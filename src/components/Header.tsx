import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  compareCount: number;
  onOpenCart: () => void;
  onOpenCompare: () => void;
  onNavigateSection: (section: 'catalog' | 'featured' | 'seminovos' | 'tradein') => void;
  promoVisible: boolean;
  onDismissPromo: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  compareCount,
  onOpenCart,
  onOpenCompare,
  onNavigateSection,
  promoVisible,
  onDismissPromo,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (target: 'catalog' | 'featured' | 'seminovos' | 'tradein' | 'compare') => {
    setMobileMenuOpen(false);
    if (target === 'compare') {
      onOpenCompare();
    } else {
      onNavigateSection(target);
    }
  };

  return (
    <div className="sticky top-0 z-40">
      <header className="bg-white/95 backdrop-blur-md border-b border-[#E5E5E7]">
        <div className="max-w-[1360px] mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element wordmark */}
          <a
            href="#topo"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-[#1D1D1F] whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/Captura_de_tela_2026-12-26_120657_d7ae873b.png"
              alt="Logo Kapuch"
              className="h-8 w-auto object-contain mix-blend-multiply shrink-0"
            />
            <span>Kapuch</span>
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B]"
          >
            <button
              type="button"
              onClick={() => handleLink('catalog')}
              className="hover:text-[#1D1D1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              iPhones
            </button>
            <button
              type="button"
              onClick={() => handleLink('featured')}
              className="hover:text-[#1D1D1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Lançamentos
            </button>
            <button
              type="button"
              onClick={() => handleLink('seminovos')}
              className="hover:text-[#1D1D1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Seminovos
            </button>
            <button
              type="button"
              onClick={() => handleLink('compare')}
              className="hover:text-[#1D1D1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              {compareCount > 0 ? `Comparar (${compareCount})` : 'Comparar'}
            </button>
            <button
              type="button"
              onClick={() => handleLink('tradein')}
              className="hover:text-[#1D1D1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Troca
            </button>
          </nav>

          {/* Zone 3: 1 primary action button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir sacola com ${cartCount} itens`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1D1D1F] text-white text-sm font-medium hover:bg-[#333336] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>{cartCount > 0 ? `Sacola (${cartCount})` : 'Sacola'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Abrir menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#E5E5E7] bg-white px-4 py-3 flex flex-col gap-1">
            {[
              { id: 'catalog' as const, label: 'Todos os iPhones' },
              { id: 'featured' as const, label: 'Lançamentos' },
              { id: 'seminovos' as const, label: 'Seminovos Certificados' },
              { id: 'compare' as const, label: compareCount > 0 ? `Comparar (${compareCount})` : 'Comparar modelos' },
              { id: 'tradein' as const, label: 'Simular troca' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.id)}
                className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Slim dismissible announcement strip below header (<=34px) */}
      {promoVisible && (
        <div className="bg-[#1D1D1F] text-white h-8 sm:h-9 px-4 flex items-center justify-center relative text-xs">
          <p className="truncate pr-7 text-center text-[#F5F5F7]">
            Até 10% off no Pix ou em até 12x sem juros · Frete grátis para todo o Brasil
          </p>
          <button
            type="button"
            onClick={onDismissPromo}
            aria-label="Fechar aviso"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-1 text-[#A1A1A6] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
