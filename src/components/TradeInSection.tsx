import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { IphoneModel } from '../types';
import { formatBRL, formatInstallment } from '../data/iphones';

interface TradeInSectionProps {
  models: IphoneModel[];
  onBuyUpgrade: (model: IphoneModel) => void;
}

const CONDITION_MULTIPLIER = [
  { key: 'impecavel', label: 'Impecável (sem marcas)', factor: 1 },
  { key: 'bom', label: 'Bom estado (leves sinais)', factor: 0.8 },
  { key: 'marcas', label: 'Com marcas visíveis / bateria <80%', factor: 0.58 },
] as const;

export const TradeInSection: React.FC<TradeInSectionProps> = ({ models, onBuyUpgrade }) => {
  const [tradeModelId, setTradeModelId] = useState('iphone-14-pro');
  const [conditionKey, setConditionKey] = useState<'impecavel' | 'bom' | 'marcas'>('impecavel');
  const [targetModelId, setTargetModelId] = useState('iphone-16-pro-max');

  const tradeModel = models.find((m) => m.id === tradeModelId) || models[0];
  const targetModel = models.find((m) => m.id === targetModelId) || models[0];
  const condition = CONDITION_MULTIPLIER.find((c) => c.key === conditionKey) || CONDITION_MULTIPLIER[0];

  const upgradeCandidates = useMemo(
    () => models.filter((m) => m.condition === 'Novo' || m.year >= 2024),
    [models]
  );

  const estimatedCredit = Math.round((tradeModel.tradeInMax * condition.factor) / 10) * 10;
  const targetPix = targetModel.storageOptions[0].pricePix;
  const targetFull = targetModel.storageOptions[0].priceFull;
  const finalPix = Math.max(0, targetPix - estimatedCredit);
  const finalFull = Math.max(0, targetFull - estimatedCredit);

  return (
    <section id="troca" className="py-16 sm:py-20 bg-[#F5F5F7] border-t border-[#E5E5E7]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left intro */}
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold text-[#0071E3] tracking-wide">
              Programa Troca Kapuch
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F] leading-tight [text-wrap:balance]">
              Use seu iPhone atual como entrada no próximo
            </h2>
            <p className="text-sm sm:text-base text-[#52525B] leading-relaxed max-w-md">
              Simule na hora o valor do seu aparelho — do iPhone XR ao iPhone 16 Pro Max — e veja quanto fica a diferença para o modelo desejado.
            </p>
          </div>

          {/* Right interactive simulator */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5E5E7] p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="trade-current" className="block text-xs font-semibold text-[#1D1D1F]">
                  Seu iPhone atual
                </label>
                <select
                  id="trade-current"
                  value={tradeModelId}
                  onChange={(e) => setTradeModelId(e.target.value)}
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2.5 text-sm text-[#1D1D1F] focus:outline-none focus:border-[#0071E3] cursor-pointer"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.year})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="trade-target" className="block text-xs font-semibold text-[#1D1D1F]">
                  Novo iPhone desejado
                </label>
                <select
                  id="trade-target"
                  value={targetModelId}
                  onChange={(e) => setTargetModelId(e.target.value)}
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2.5 text-sm text-[#1D1D1F] focus:outline-none focus:border-[#0071E3] cursor-pointer"
                >
                  {upgradeCandidates.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.storageOptions[0].size})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#1D1D1F]">Estado de conservação</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {CONDITION_MULTIPLIER.map((item) => {
                  const active = item.key === conditionKey;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setConditionKey(item.key)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer border ${
                        active
                          ? 'border-[#0071E3] bg-[#0071E3]/5 text-[#1D1D1F]'
                          : 'border-[#E5E5E7] text-[#52525B] hover:border-[#A1A1A6]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 border-t border-[#E5E5E7] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs text-[#6E6E73] tabular-nums">
                  Crédito estimado pelo {tradeModel.name}:{' '}
                  <span className="font-semibold text-[#15803D]">- {formatBRL(estimatedCredit)}</span>
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-[#1D1D1F] tabular-nums">
                    {formatBRL(finalPix)}
                  </span>
                  <span className="text-xs text-[#6E6E73]">no Pix com a troca</span>
                </div>
                <p className="text-xs text-[#6E6E73] tabular-nums">
                  ou {formatInstallment(finalFull, 12)} sem juros
                </p>
              </div>

              <button
                type="button"
                onClick={() => onBuyUpgrade(targetModel)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1D1D1F] text-white text-sm font-medium hover:bg-[#333336] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ver {targetModel.name}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
