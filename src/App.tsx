import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, GitCompareArrows, Search, SlidersHorizontal, X } from 'lucide-react';
import { CartItem, ConditionType, GenerationKey, IphoneModel, LineTier, SortOption } from './types';
import { GENERATION_TABS, HERO_IMAGES, IPHONES } from './data/iphones';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CompareModal } from './components/CompareModal';
import { TradeInSection } from './components/TradeInSection';
import { CartDrawer } from './components/CartDrawer';

const CART_STORAGE_KEY = 'kapuch_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [promoVisible, setPromoVisible] = useState(true);
  const [selectedGeneration, setSelectedGeneration] = useState<'all' | GenerationKey>('all');
  const [selectedCondition, setSelectedCondition] = useState<'all' | ConditionType>('all');
  const [selectedTier, setSelectedTier] = useState<'all' | LineTier>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);

  const [comparedIds, setComparedIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const [detailState, setDetailState] = useState<{
    model: IphoneModel | null;
    colorIndex: number;
    storageIndex: number;
  }>({ model: null, colorIndex: 0, storageIndex: 0 });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = IPHONES.filter((m) => {
      if (selectedGeneration !== 'all' && m.generation !== selectedGeneration) return false;
      if (selectedCondition !== 'all' && m.condition !== selectedCondition) return false;
      if (selectedTier !== 'all' && m.tier !== selectedTier) return false;
      if (q) {
        const haystack = `${m.name} ${m.chip} ${m.shortTagline} ${m.colors.map((c) => c.name).join(' ')} ${m.year}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'newest':
        sorted.sort((a, b) => b.year - a.year || b.storageOptions[0].pricePix - a.storageOptions[0].pricePix);
        break;
      case 'price-asc':
        sorted.sort((a, b) => a.storageOptions[0].pricePix - b.storageOptions[0].pricePix);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.storageOptions[0].pricePix - a.storageOptions[0].pricePix);
        break;
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => {
          const fa = a.featuredOrder ?? 999;
          const fb = b.featuredOrder ?? 999;
          if (fa !== fb) return fa - fb;
          return b.year - a.year;
        });
        break;
    }
    return sorted;
  }, [selectedGeneration, selectedCondition, selectedTier, searchQuery, sortBy]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (
    model: IphoneModel,
    colorIndex: number,
    storageIndex: number,
    warranty = false
  ) => {
    const color = model.colors[colorIndex] || model.colors[0];
    const storage = model.storageOptions[storageIndex] || model.storageOptions[0];
    const key = `${model.id}::${color.name}::${storage.size}::${warranty ? 'care' : 'std'}`;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) => (item.key === key ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [
        ...prev,
        {
          key,
          modelId: model.id,
          modelName: model.name,
          color,
          storage,
          cameraLayout: model.cameraLayout,
          condition: model.condition,
          quantity: 1,
          warranty,
        },
      ];
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleToggleCompare = (modelId: string) => {
    setComparedIds((prev) => {
      if (prev.includes(modelId)) return prev.filter((id) => id !== modelId);
      if (prev.length >= 4) return [...prev.slice(1), modelId];
      return [...prev, modelId];
    });
  };

  const resetFilters = () => {
    setSelectedGeneration('all');
    setSelectedCondition('all');
    setSelectedTier('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  const scrollToCatalog = () => {
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavigateSection = (section: 'catalog' | 'featured' | 'seminovos' | 'tradein') => {
    if (section === 'tradein') {
      document.getElementById('troca')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (section === 'featured') {
      setSelectedGeneration('16');
      setSelectedCondition('all');
      setSelectedTier('all');
      setSearchQuery('');
      scrollToCatalog();
      return;
    }
    if (section === 'seminovos') {
      setSelectedGeneration('all');
      setSelectedCondition('Seminovo Certificado');
      setSelectedTier('all');
      setSearchQuery('');
      scrollToCatalog();
      return;
    }
    resetFilters();
    scrollToCatalog();
  };

  const hasActiveFilters =
    selectedGeneration !== 'all' ||
    selectedCondition !== 'all' ||
    selectedTier !== 'all' ||
    searchQuery.trim() !== '';

  return (
    <div id="topo" className="min-h-screen flex flex-col bg-white text-[#1D1D1F]">
      <Header
        cartCount={totalCartCount}
        compareCount={comparedIds.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenCompare={() => setCompareOpen(true)}
        onNavigateSection={handleNavigateSection}
        promoVisible={promoVisible}
        onDismissPromo={() => setPromoVisible(false)}
      />

      <main className="flex-1">
        {/* Hero Banner */}
        <section className="relative bg-[#F5F5F7] border-b border-[#E5E5E7] overflow-hidden">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[420px] lg:min-h-[480px]">
              <div className="lg:col-span-5 py-12 lg:py-16 flex flex-col justify-center gap-5 z-10">
                <p className="text-xs font-semibold tracking-wide text-[#0071E3]">
                  Linha completa iPhone · 2018 a 2024
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#1D1D1F] leading-[1.08] [text-wrap:balance]">
                  Todos os iPhones, do XR ao 16 Pro Max.
                </h1>
                <p className="text-sm sm:text-base text-[#52525B] leading-relaxed max-w-md">
                  24 modelos reunidos em um só lugar — dos clássicos seminovos certificados ao iPhone 16 Pro Max em titânio com chip A18 Pro.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0071E3] text-white text-sm font-semibold hover:bg-[#0077ED] transition-colors cursor-pointer"
                  >
                    <span>Explorar catálogo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareOpen(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#D2D2D7] text-[#1D1D1F] text-sm font-medium hover:bg-[#FAFAFB] transition-colors cursor-pointer"
                  >
                    <GitCompareArrows className="w-4 h-4" />
                    <span>Comparar modelos</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 relative flex items-end justify-center lg:justify-end min-h-[260px] lg:min-h-0">
                <img
                  src={HERO_IMAGES.flagship}
                  alt="iPhone 16 Pro em Titânio Natural e iPhone 16 em Ultramarino"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center lg:object-right max-h-[480px]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Studio Highlights Row (3 visual editorial cards using real generated studio photography) */}
        <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <button
              type="button"
              onClick={() => {
                setSelectedGeneration('16');
                setSelectedCondition('all');
                setSelectedTier('all');
                scrollToCatalog();
              }}
              className="group text-left bg-[#F5F5F7] rounded-2xl overflow-hidden border border-[#E5E5E7] flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAEAEF]">
                <img
                  src={HERO_IMAGES.pro16}
                  alt="iPhone 16 Pro em Titânio Natural"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5 space-y-1">
                <p className="text-xs font-medium text-[#6E6E73]">Geração 16 · Titânio</p>
                <h2 className="font-display text-lg font-bold text-[#1D1D1F]">
                  iPhone 16 Pro & Pro Max
                </h2>
                <p className="text-xs text-[#52525B]">Chip A18 Pro, Controle da Câmera e 4K 120 qps.</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                const ip16 = IPHONES.find((m) => m.id === 'iphone-16');
                if (ip16) setDetailState({ model: ip16, colorIndex: 0, storageIndex: 0 });
              }}
              className="group text-left bg-[#F5F5F7] rounded-2xl overflow-hidden border border-[#E5E5E7] flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAEAEF]">
                <img
                  src={HERO_IMAGES.duo16}
                  alt="iPhone 16 na cor Ultramarino"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5 space-y-1">
                <p className="text-xs font-medium text-[#6E6E73]">Linha Principal · A18</p>
                <h2 className="font-display text-lg font-bold text-[#1D1D1F]">
                  Conheça o iPhone 16
                </h2>
                <p className="text-xs text-[#52525B]">Câmera dupla 48 MP vertical e Apple Intelligence.</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedGeneration('all');
                setSelectedCondition('Seminovo Certificado');
                setSelectedTier('all');
                scrollToCatalog();
              }}
              className="group text-left bg-[#F5F5F7] rounded-2xl overflow-hidden border border-[#E5E5E7] flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAEAEF]">
                <img
                  src={HERO_IMAGES.classicXr}
                  alt="iPhone XR clássico na cor Coral"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5 space-y-1">
                <p className="text-xs font-medium text-[#6E6E73]">Garantia de 12 meses</p>
                <h2 className="font-display text-lg font-bold text-[#1D1D1F]">
                  Seminovos do XR ao 14 Pro
                </h2>
                <p className="text-xs text-[#52525B]">Revisados em 32 pontos com bateria homologada.</p>
              </div>
            </button>
          </div>
        </section>

        {/* Main Catalog Section */}
        <section id="catalogo" className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-20">
          {/* Breadcrumb & title */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E5E7]">
            <div className="space-y-1.5">
              <nav aria-label="Caminho" className="text-xs text-[#6E6E73] flex items-center gap-1.5">
                <span>Início</span>
                <span aria-hidden="true">/</span>
                <span>iPhone</span>
                <span aria-hidden="true">/</span>
                <span className="text-[#1D1D1F] font-medium">Do XR ao 16 Pro Max</span>
              </nav>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
                Catálogo de iPhones
              </h2>
            </div>
            <p className="text-sm text-[#6E6E73] tabular-nums">
              Exibindo <span className="font-semibold text-[#1D1D1F]">{filteredModels.length}</span> de{' '}
              {IPHONES.length} modelos
            </p>
          </div>

          {/* Generation Tabs */}
          <div className="py-5 overflow-x-auto no-scrollbar">
            <div className="inline-flex items-center gap-2" role="tablist" aria-label="Filtrar por geração">
              {GENERATION_TABS.map((tab) => {
                const active = selectedGeneration === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedGeneration(tab.key)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#1D1D1F] text-white'
                        : 'bg-[#F5F5F7] text-[#3F3F46] hover:bg-[#E5E5E7]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search & Secondary Filters Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 pb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#6E6E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar modelo, cor ou chip (ex.: 16 Pro, XR, Titânio)"
                aria-label="Buscar iPhone"
                className="w-full rounded-full border border-[#D2D2D7] bg-white pl-10 pr-4 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#0071E3]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:ml-auto">
              <div className="inline-flex items-center gap-1 p-1 bg-[#F5F5F7] rounded-full">
                {(
                  [
                    { key: 'all', label: 'Todos' },
                    { key: 'Novo', label: 'Novos' },
                    { key: 'Seminovo Certificado', label: 'Seminovos' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSelectedCondition(opt.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedCondition === opt.key
                        ? 'bg-white text-[#1D1D1F] shadow-xs'
                        : 'text-[#52525B] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <select
                value={selectedTier}
                aria-label="Filtrar por linha"
                onChange={(e) => setSelectedTier(e.target.value as 'all' | LineTier)}
                className="rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0071E3] cursor-pointer"
              >
                <option value="all">Todas as linhas</option>
                <option value="Pro">Linha Pro / Pro Max</option>
                <option value="Padrão">Linha Padrão / Plus</option>
                <option value="Essencial">Linha Essencial (XR)</option>
                <option value="Compacto">Linha mini</option>
              </select>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-3.5 py-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#6E6E73]" />
                <select
                  value={sortBy}
                  aria-label="Ordenar modelos"
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="text-xs font-medium text-[#1D1D1F] bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="featured">Destaques</option>
                  <option value="newest">Mais recentes</option>
                  <option value="price-asc">Menor preço</option>
                  <option value="price-desc">Maior preço</option>
                  <option value="name">Nome (A–Z)</option>
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#0071E3] hover:underline whitespace-nowrap cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Limpar</span>
                </button>
              )}
            </div>
          </div>

          {/* Product Grid */}
          {filteredModels.length === 0 ? (
            <div className="py-20 text-center rounded-3xl bg-[#F5F5F7] border border-[#E5E5E7] space-y-3">
              <p className="font-display text-lg font-semibold text-[#1D1D1F]">
                Nenhum iPhone encontrado com esses filtros.
              </p>
              <p className="text-sm text-[#6E6E73]">
                Limpe a busca ou troque a geração selecionada para ver todos os 24 modelos.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 px-5 py-2.5 rounded-full bg-[#1D1D1F] text-white text-sm font-medium hover:bg-[#333336] transition-colors cursor-pointer"
              >
                Mostrar todos os modelos
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredModels.map((model) => (
                <ProductCard
                  key={model.id}
                  model={model}
                  isCompared={comparedIds.includes(model.id)}
                  onToggleCompare={handleToggleCompare}
                  onOpenDetails={(m, colorIndex, storageIndex) =>
                    setDetailState({ model: m, colorIndex, storageIndex })
                  }
                  onAddToCart={(m, colorIndex, storageIndex) =>
                    handleAddToCart(m, colorIndex, storageIndex, false)
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* Trade-In Simulator */}
        <TradeInSection
          models={IPHONES}
          onBuyUpgrade={(model) => setDetailState({ model, colorIndex: 0, storageIndex: 0 })}
        />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E5E5E7] py-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2">
                <img
                  src="/assets/aistudio/Captura_de_tela_2026-12-26_120657_d7ae873b.png"
                  alt="Logo Kapuch"
                  className="h-7 w-auto object-contain mix-blend-multiply shrink-0"
                />
                <p className="font-display text-base font-bold text-[#1D1D1F]">Kapuch</p>
              </div>
              <p className="text-[#6E6E73] leading-relaxed">
                Catálogo completo de iPhones novos e seminovos certificados, do iPhone XR ao iPhone 16 Pro Max.
              </p>
            </div>
            <div className="space-y-2.5">
              <p className="font-semibold text-[#1D1D1F]">Gerações</p>
              <ul className="space-y-1.5 text-[#6E6E73]">
                {(['16', '15', '14', '13'] as GenerationKey[]).map((gen) => (
                  <li key={gen}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGeneration(gen);
                        scrollToCatalog();
                      }}
                      className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                    >
                      Linha iPhone {gen}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2.5">
              <p className="font-semibold text-[#1D1D1F]">Clássicos</p>
              <ul className="space-y-1.5 text-[#6E6E73]">
                {(['12', '11', 'XR'] as GenerationKey[]).map((gen) => (
                  <li key={gen}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGeneration(gen);
                        scrollToCatalog();
                      }}
                      className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                    >
                      Linha iPhone {gen}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2.5">
              <p className="font-semibold text-[#1D1D1F]">Pagamento e envio</p>
              <ul className="space-y-1.5 text-[#6E6E73]">
                <li>Pix com 10% de desconto</li>
                <li>Cartão em até 12x sem juros</li>
                <li>Frete grátis para todo o Brasil</li>
                <li>Garantia de 12 meses em toda a loja</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-[#F0F0F2] flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-[#6E6E73]">
            <p>© 2026 Kapuch. Todos os direitos reservados.</p>
            <p>Preços e condições ilustrativos de catálogo.</p>
          </div>
        </div>
      </footer>

      {/* Floating Compare Bar (only when models are selected) */}
      {comparedIds.length > 0 && !compareOpen && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 bg-[#1D1D1F] text-white rounded-full shadow-xl px-4 py-2.5 flex items-center gap-3 text-xs sm:text-sm max-w-[calc(100vw-2rem)]">
          <span className="truncate tabular-nums">
            {comparedIds.length} {comparedIds.length === 1 ? 'modelo selecionado' : 'modelos selecionados'}
          </span>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="px-3.5 py-1.5 rounded-full bg-[#0071E3] text-white font-semibold hover:bg-[#0077ED] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Comparar
          </button>
          <button
            type="button"
            onClick={() => setComparedIds([])}
            aria-label="Limpar comparativo"
            className="p-1 text-[#A1A1A6] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modals & Drawers */}
      <ProductDetailModal
        model={detailState.model}
        initialColorIndex={detailState.colorIndex}
        initialStorageIndex={detailState.storageIndex}
        isCompared={detailState.model ? comparedIds.includes(detailState.model.id) : false}
        onClose={() => setDetailState((prev) => ({ ...prev, model: null }))}
        onToggleCompare={handleToggleCompare}
        onAddToCart={handleAddToCart}
      />

      <CompareModal
        open={compareOpen}
        allModels={IPHONES}
        comparedIds={comparedIds}
        onClose={() => setCompareOpen(false)}
        onSetComparedIds={setComparedIds}
        onOpenDetails={(m) => setDetailState({ model: m, colorIndex: 0, storageIndex: 0 })}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}
