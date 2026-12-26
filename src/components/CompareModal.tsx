import React, { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import { IphoneModel } from '../types';
import { formatBRL } from '../data/iphones';
import { IphoneDeviceArt } from './IphoneDeviceArt';

interface CompareModalProps {
  open: boolean;
  allModels: IphoneModel[];
  comparedIds: string[];
  onClose: () => void;
  onSetComparedIds: (ids: string[]) => void;
  onOpenDetails: (model: IphoneModel) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  open,
  allModels,
  comparedIds,
  onClose,
  onSetComparedIds,
  onOpenDetails,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const selectedModels = comparedIds
    .map((id) => allModels.find((m) => m.id === id))
    .filter((m): m is IphoneModel => Boolean(m));

  // If user opens compare directly with empty list, pre-seed iconic trio: XR, 15 Pro, 16 Pro Max
  const displaySlots =
    selectedModels.length > 0
      ? selectedModels
      : ['iphone-16-pro-max', 'iphone-15-pro', 'iphone-xr']
          .map((id) => allModels.find((m) => m.id === id))
          .filter((m): m is IphoneModel => Boolean(m));

  const updateSlot = (slotIdx: number, newModelId: string) => {
    const base = selectedModels.length > 0 ? [...comparedIds] : displaySlots.map((m) => m.id);
    base[slotIdx] = newModelId;
    onSetComparedIds(Array.from(new Set(base)));
  };

  const removeSlot = (id: string) => {
    const base = selectedModels.length > 0 ? comparedIds : displaySlots.map((m) => m.id);
    onSetComparedIds(base.filter((x) => x !== id));
  };

  const addSlot = () => {
    const base = selectedModels.length > 0 ? [...comparedIds] : displaySlots.map((m) => m.id);
    if (base.length >= 4) return;
    const next = allModels.find((m) => !base.includes(m.id));
    if (next) onSetComparedIds([...base, next.id]);
  };

  const rows: Array<{ label: string; render: (m: IphoneModel) => string }> = [
    { label: 'Ano de lançamento', render: (m) => String(m.year) },
    { label: 'Condição', render: (m) => m.condition },
    { label: 'Tela', render: (m) => `${m.screenSize} ${m.displayType}` },
    { label: 'Taxa de atualização', render: (m) => m.refreshRate },
    { label: 'Processador', render: (m) => m.chip },
    { label: 'Sistema de câmeras', render: (m) => m.cameraTitle },
    { label: 'Bateria', render: (m) => m.batteryHours },
    { label: 'Conector', render: (m) => m.connector },
    { label: 'Dynamic Island', render: (m) => (m.dynamicIsland ? 'Sim' : 'Não') },
    { label: 'Apple Intelligence', render: (m) => (m.appleIntelligence ? 'Sim' : 'Não') },
    { label: 'Conectividade 5G', render: (m) => (m.fiveG ? 'Sim' : '4G LTE') },
    { label: 'Material', render: (m) => m.material },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Comparativo de modelos iPhone"
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-[1080px] sm:rounded-3xl overflow-y-auto shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#E5E5E7]">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1D1D1F] tracking-tight">
              Compare modelos de iPhone
            </h2>
            <p className="text-sm text-[#6E6E73] mt-1">
              Selecione qualquer modelo do iPhone XR ao iPhone 16 Pro Max para comparar lado a lado.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {displaySlots.length < 4 && (
              <button
                type="button"
                onClick={addSlot}
                className="px-4 py-2 rounded-full border border-[#D2D2D7] text-xs font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors whitespace-nowrap cursor-pointer"
              >
                + Adicionar modelo
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar comparativo"
              className="w-10 h-10 rounded-full hover:bg-[#F5F5F7] flex items-center justify-center text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto mt-6">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th className="w-44 text-left align-bottom pb-5 pr-4 text-xs font-semibold text-[#6E6E73]">
                  Especificação
                </th>
                {displaySlots.map((m, idx) => (
                  <th key={`${m.id}-${idx}`} className="align-top pb-5 px-3 min-w-[180px]">
                    <div className="flex flex-col items-center gap-3">
                      <div className="relative w-full aspect-[4/3] bg-[#F5F5F7] rounded-2xl overflow-hidden flex items-center justify-center">
                        <IphoneDeviceArt color={m.colors[0]} layout={m.cameraLayout} modelId={m.id} size="sm" />
                        {displaySlots.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeSlot(m.id)}
                            aria-label={`Remover ${m.name}`}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-[#6E6E73] hover:text-[#DC2626] transition-colors cursor-pointer shadow-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <select
                        value={m.id}
                        aria-label={`Escolher modelo na coluna ${idx + 1}`}
                        onChange={(e) => updateSlot(idx, e.target.value)}
                        className="w-full text-xs font-semibold text-[#1D1D1F] bg-white border border-[#D2D2D7] rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#0071E3] cursor-pointer"
                      >
                        {allModels.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.name} ({opt.year})
                          </option>
                        ))}
                      </select>
                      <div className="text-center">
                        <div className="font-display text-base font-bold text-[#1D1D1F] tabular-nums">
                          {formatBRL(m.storageOptions[0].pricePix)}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenDetails(m);
                          }}
                          className="text-xs font-medium text-[#0071E3] hover:underline mt-0.5 cursor-pointer"
                        >
                          Ver opções
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-[#F0F0F2]">
                  <td className="py-3 pr-4 text-xs font-medium text-[#6E6E73]">{row.label}</td>
                  {displaySlots.map((m, idx) => (
                    <td
                      key={`${row.label}-${m.id}-${idx}`}
                      className="py-3 px-3 text-xs text-[#1D1D1F] text-center font-medium tabular-nums"
                    >
                      {row.render(m)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
