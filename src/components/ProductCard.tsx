import React, { useState } from 'react';
import { Check, GitCompareArrows, ShoppingBag } from 'lucide-react';
import { IphoneModel } from '../types';
import { formatBRL, formatInstallment } from '../data/iphones';
import { IphoneDeviceArt } from './IphoneDeviceArt';

interface ProductCardProps {
  model: IphoneModel;
  isCompared: boolean;
  onToggleCompare: (modelId: string) => void;
  onOpenDetails: (model: IphoneModel, colorIndex: number, storageIndex: number) => void;
  onAddToCart: (model: IphoneModel, colorIndex: number, storageIndex: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  model,
  isCompared,
  onToggleCompare,
  onOpenDetails,
  onAddToCart,
}) => {
  const [colorIdx, setColorIdx] = useState(0);
  const [storageIdx, setStorageIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const selectedColor = model.colors[colorIdx] || model.colors[0];
  const selectedStorage = model.storageOptions[storageIdx] || model.storageOptions[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(model, colorIdx, storageIdx);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-white rounded-2xl border border-[#E5E5E7] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(0,0,0,0.06)]">
      {/* Studio backdrop image area */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetails(model, colorIdx, storageIdx)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetails(model, colorIdx, storageIdx);
          }
        }}
        className="relative bg-[#F5F5F7] aspect-[4/3] flex items-center justify-center cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-[#0071E3]"
      >
        {/* Quiet top-left kicker text */}
        {model.kicker && (
          <span className="absolute top-3.5 left-4 z-10 text-[11px] font-semibold tracking-wide text-[#9A3412] bg-white/85 backdrop-blur-xs px-2 py-0.5 rounded">
            {model.kicker}
          </span>
        )}

        {/* Compare toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleCompare(model.id);
          }}
          aria-pressed={isCompared}
          aria-label={isCompared ? `Remover ${model.name} do comparativo` : `Comparar ${model.name}`}
          title={isCompared ? 'Remover do comparativo' : 'Adicionar ao comparativo'}
          className={`absolute top-3 right-3 z-10 h-8 px-2.5 rounded-full text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs ${
            isCompared
              ? 'bg-[#0071E3] text-white'
              : 'bg-white/90 text-[#52525B] hover:text-[#1D1D1F] hover:bg-white'
          }`}
        >
          <GitCompareArrows className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isCompared ? 'Comparando' : 'Comparar'}</span>
        </button>

        <IphoneDeviceArt
          color={selectedColor}
          layout={model.cameraLayout}
          modelId={model.id}
          size="md"
          className="transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </div>

      {/* Card body */}
      <div className="flex flex-col flex-1 p-5 gap-3.5">
        {/* Clean unboxed metadata */}
        <div className="flex items-center gap-1.5 text-xs text-[#6E6E73] tabular-nums">
          <span>{model.year}</span>
          <span aria-hidden="true">·</span>
          <span>{model.condition === 'Novo' ? 'Novo' : 'Seminovo'}</span>
          <span aria-hidden="true">·</span>
          <span>{model.screenSize}</span>
        </div>

        {/* Title & tagline */}
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-[#1D1D1F] leading-snug tracking-tight">
            <button
              type="button"
              onClick={() => onOpenDetails(model, colorIdx, storageIdx)}
              className="text-left hover:text-[#0071E3] transition-colors cursor-pointer"
            >
              {model.name}
            </button>
          </h3>
          <p className="text-[13px] text-[#6E6E73] truncate">{model.shortTagline}</p>
        </div>

        {/* Interactive color swatches */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            {model.colors.map((c, idx) => {
              const active = idx === colorIdx;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColorIdx(idx)}
                  aria-label={`Cor ${c.name}`}
                  title={c.name}
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0071E3] ${
                    active ? 'ring-2 ring-offset-2 ring-[#1D1D1F] scale-105' : 'hover:scale-110 ring-1 ring-black/15'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>
          <p className="text-xs text-[#6E6E73] truncate">{selectedColor.name}</p>
        </div>

        {/* Storage variant buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {model.storageOptions.map((st, idx) => {
            const active = idx === storageIdx;
            return (
              <button
                key={st.size}
                type="button"
                onClick={() => setStorageIdx(idx)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#1D1D1F] text-white'
                    : 'bg-[#F5F5F7] text-[#3F3F46] hover:bg-[#E5E5E7]'
                }`}
              >
                {st.size}
              </button>
            );
          })}
        </div>

        {/* Price block pushed to bottom */}
        <div className="mt-auto pt-3 border-t border-[#F0F0F2] space-y-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-xl font-bold text-[#1D1D1F] tabular-nums">
                {formatBRL(selectedStorage.pricePix)}
              </span>
              <span className="text-xs text-[#6E6E73]">no Pix</span>
            </div>
            <p className="text-xs text-[#6E6E73] mt-0.5 tabular-nums">
              ou {formatInstallment(selectedStorage.priceFull, 12)} sem juros
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleQuickAdd}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                justAdded
                  ? 'bg-[#15803D] text-white'
                  : 'bg-[#0071E3] text-white hover:bg-[#0077ED]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Adicionado</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>Comprar</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onOpenDetails(model, colorIdx, storageIdx)}
              className="px-4 py-2.5 rounded-full border border-[#D2D2D7] text-sm font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Detalhes
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
