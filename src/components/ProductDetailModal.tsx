import React, { useEffect, useState } from 'react';
import { Check, GitCompareArrows, ShieldCheck, ShoppingBag, Truck, X } from 'lucide-react';
import { IphoneModel } from '../types';
import { formatBRL, formatInstallment } from '../data/iphones';
import { IphoneDeviceArt } from './IphoneDeviceArt';

interface ProductDetailModalProps {
  model: IphoneModel | null;
  initialColorIndex: number;
  initialStorageIndex: number;
  isCompared: boolean;
  onClose: () => void;
  onToggleCompare: (modelId: string) => void;
  onAddToCart: (model: IphoneModel, colorIndex: number, storageIndex: number, warranty: boolean) => void;
}

const WARRANTY_PRICE = 599;

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  model,
  initialColorIndex,
  initialStorageIndex,
  isCompared,
  onClose,
  onToggleCompare,
  onAddToCart,
}) => {
  const [colorIdx, setColorIdx] = useState(initialColorIndex);
  const [storageIdx, setStorageIdx] = useState(initialStorageIndex);
  const [warranty, setWarranty] = useState(false);

  useEffect(() => {
    setColorIdx(initialColorIndex);
    setStorageIdx(initialStorageIndex);
    setWarranty(false);
  }, [model?.id, initialColorIndex, initialStorageIndex]);

  useEffect(() => {
    if (!model) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [model, onClose]);

  if (!model) return null;

  const selectedColor = model.colors[colorIdx] || model.colors[0];
  const selectedStorage = model.storageOptions[storageIdx] || model.storageOptions[0];
  const totalPix = selectedStorage.pricePix + (warranty ? WARRANTY_PRICE : 0);
  const totalFull = selectedStorage.priceFull + (warranty ? WARRANTY_PRICE : 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-[960px] sm:rounded-3xl overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes"
          className="sticky sm:absolute top-4 right-4 ml-auto z-10 w-10 h-10 rounded-full bg-white/95 border border-[#E5E5E7] flex items-center justify-center text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Product gallery */}
          <div className="md:col-span-5 bg-[#F5F5F7] flex flex-col items-center justify-between min-h-[300px] overflow-hidden">
            <div className="w-full flex-1 aspect-[4/3] md:aspect-auto overflow-hidden">
              <IphoneDeviceArt color={selectedColor} layout={model.cameraLayout} modelId={model.id} size="lg" />
            </div>
            <div className="w-full py-4 px-6 text-center space-y-0.5 bg-[#F5F5F7] border-t border-[#E5E5E7]">
              <p className="text-sm font-medium text-[#1D1D1F]">{selectedColor.name}</p>
              <p className="text-xs text-[#6E6E73]">
                {model.material} · {model.connector}
              </p>
            </div>
          </div>

          {/* Right: Contiguous purchase module */}
          <div className="md:col-span-7 p-6 sm:p-8 space-y-6">
            <div className="space-y-2 pr-8">
              <div className="flex items-center gap-2 text-xs text-[#6E6E73] tabular-nums">
                <span>Linha {model.generation}</span>
                <span aria-hidden="true">·</span>
                <span>{model.year}</span>
                <span aria-hidden="true">·</span>
                <span>{model.condition}</span>
              </div>
              <h2 id="pdp-title" className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
                {model.name}
              </h2>
              <p className="text-sm text-[#52525B] leading-relaxed">{model.description}</p>
            </div>

            {/* Color selector */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#1D1D1F]">
                Cor: <span className="font-normal text-[#6E6E73]">{selectedColor.name}</span>
              </p>
              <div className="flex items-center gap-2.5 flex-wrap">
                {model.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColorIdx(idx)}
                    aria-label={`Selecionar cor ${c.name}`}
                    className={`w-8 h-8 rounded-full transition-transform cursor-pointer ${
                      idx === colorIdx ? 'ring-2 ring-offset-2 ring-[#0071E3] scale-105' : 'ring-1 ring-black/15 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Storage selector */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#1D1D1F]">Capacidade</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {model.storageOptions.map((st, idx) => (
                  <button
                    key={st.size}
                    type="button"
                    onClick={() => setStorageIdx(idx)}
                    className={`px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer tabular-nums ${
                      idx === storageIdx
                        ? 'border-[#0071E3] bg-[#0071E3]/5 text-[#1D1D1F]'
                        : 'border-[#E5E5E7] bg-white hover:border-[#A1A1A6]'
                    }`}
                  >
                    <div className="text-sm font-semibold">{st.size}</div>
                    <div className="text-[11px] text-[#6E6E73]">{formatBRL(st.pricePix)}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional protection plan */}
            <label className="flex items-start gap-3 p-4 rounded-xl border border-[#E5E5E7] bg-[#FAFAFB] cursor-pointer hover:border-[#0071E3]/50 transition-colors">
              <input
                type="checkbox"
                checked={warranty}
                onChange={(e) => setWarranty(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#0071E3]"
              />
              <div className="flex-1 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#1D1D1F] inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#0071E3]" />
                    Garantia Estendida Kapuch Care (+12 meses)
                  </span>
                  <span className="font-semibold text-[#1D1D1F] tabular-nums whitespace-nowrap">
                    + {formatBRL(WARRANTY_PRICE)}
                  </span>
                </div>
                <p className="text-xs text-[#6E6E73] mt-0.5">
                  Proteção adicional para tela, bateria e danos acidentais com atendimento expresso.
                </p>
              </div>
            </label>

            {/* Price & CTAs */}
            <div className="pt-2 border-t border-[#E5E5E7] space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="font-display text-3xl font-bold text-[#1D1D1F] tabular-nums">
                    {formatBRL(totalPix)}
                  </span>
                  <span className="text-xs text-[#6E6E73] ml-2">à vista no Pix (10% off)</span>
                  <p className="text-xs text-[#6E6E73] mt-0.5 tabular-nums">
                    ou {formatInstallment(totalFull, 12)} sem juros no cartão
                  </p>
                </div>
                <div className="text-xs text-[#15803D] inline-flex items-center gap-1 font-medium">
                  <Truck className="w-4 h-4" />
                  <span>Frete grátis Brasil</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(model, colorIdx, storageIdx, warranty);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0071E3] text-white text-sm font-semibold hover:bg-[#0077ED] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Adicionar à sacola</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCompare(model.id)}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border text-sm font-medium transition-colors cursor-pointer ${
                    isCompared
                      ? 'border-[#0071E3] text-[#0071E3] bg-[#0071E3]/5'
                      : 'border-[#D2D2D7] text-[#1D1D1F] hover:bg-[#F5F5F7]'
                  }`}
                >
                  {isCompared ? <Check className="w-4 h-4" /> : <GitCompareArrows className="w-4 h-4" />}
                  <span>{isCompared ? 'No comparativo' : 'Comparar'}</span>
                </button>
              </div>
            </div>

            {/* Technical specs list */}
            <div className="pt-4 border-t border-[#E5E5E7]">
              <h3 className="font-display text-sm font-semibold text-[#1D1D1F] mb-3">
                Especificações principais
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                <div className="flex justify-between gap-3 py-1.5 border-b border-[#F0F0F2]">
                  <dt className="text-[#6E6E73]">Tela</dt>
                  <dd className="text-[#1D1D1F] font-medium text-right">{model.screenSize} {model.displayType}</dd>
                </div>
                <div className="flex justify-between gap-3 py-1.5 border-b border-[#F0F0F2]">
                  <dt className="text-[#6E6E73]">Taxa de atualização</dt>
                  <dd className="text-[#1D1D1F] font-medium text-right">{model.refreshRate}</dd>
                </div>
                <div className="flex justify-between gap-3 py-1.5 border-b border-[#F0F0F2]">
                  <dt className="text-[#6E6E73]">Chip</dt>
                  <dd className="text-[#1D1D1F] font-medium text-right">{model.chip}</dd>
                </div>
                <div className="flex justify-between gap-3 py-1.5 border-b border-[#F0F0F2]">
                  <dt className="text-[#6E6E73]">Bateria</dt>
                  <dd className="text-[#1D1D1F] font-medium text-right">{model.batteryHours}</dd>
                </div>
                <div className="flex justify-between gap-3 py-1.5 border-b border-[#F0F0F2]">
                  <dt className="text-[#6E6E73]">Conector</dt>
                  <dd className="text-[#1D1D1F] font-medium text-right">{model.connector}</dd>
                </div>
                <div className="flex justify-between gap-3 py-1.5 border-b border-[#F0F0F2]">
                  <dt className="text-[#6E6E73]">Apple Intelligence</dt>
                  <dd className="text-[#1D1D1F] font-medium text-right">{model.appleIntelligence ? 'Compatível' : 'Não'}</dd>
                </div>
                <div className="sm:col-span-2 flex justify-between gap-3 py-1.5 border-b border-[#F0F0F2]">
                  <dt className="text-[#6E6E73] shrink-0">Câmeras</dt>
                  <dd className="text-[#1D1D1F] font-medium text-right">{model.cameraDetails}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
