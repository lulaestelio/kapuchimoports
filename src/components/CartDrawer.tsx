import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem } from '../types';
import { formatBRL, formatInstallment } from '../data/iphones';
import { IphoneDeviceArt } from './IphoneDeviceArt';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const WARRANTY_PRICE = 599;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [cep, setCep] = useState('');
  const [shippingMsg, setShippingMsg] = useState<string | null>(null);
  const [step, setStep] = useState<'bag' | 'checkout' | 'done'>('bag');
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card'>('pix');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [orderNumber, setOrderNumber] = useState('');

  if (!open) return null;

  const subtotalPix = items.reduce(
    (sum, item) => sum + (item.storage.pricePix + (item.warranty ? WARRANTY_PRICE : 0)) * item.quantity,
    0
  );
  const subtotalFull = items.reduce(
    (sum, item) => sum + (item.storage.priceFull + (item.warranty ? WARRANTY_PRICE : 0)) * item.quantity,
    0
  );

  const handleCalcShipping = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cep.replace(/\D/g, '');
    if (digits.length !== 8) {
      setShippingMsg('Informe um CEP válido com 8 dígitos.');
      return;
    }
    const prefix = Number(digits.slice(0, 2));
    const days = prefix <= 29 ? '1 a 3 dias úteis' : prefix <= 59 ? '3 a 5 dias úteis' : '4 a 7 dias úteis';
    setShippingMsg(`Frete grátis para o CEP ${digits.slice(0, 5)}-${digits.slice(5)} · Entrega em ${days}.`);
  };

  const handleFinishOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const randomNum = String(100000 + Math.floor(Math.random() * 899999));
    setOrderNumber(randomNum);
    setStep('done');
    onClearCart();
  };

  const closeAndReset = () => {
    if (step === 'done') setStep('bag');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs" onClick={closeAndReset}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Sacola de compras"
        className="relative bg-white w-full max-w-md h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E5E5E7] flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#1D1D1F]">
            {step === 'bag' && `Sua sacola (${items.reduce((s, i) => s + i.quantity, 0)})`}
            {step === 'checkout' && 'Finalizar pedido'}
            {step === 'done' && 'Pedido confirmado'}
          </h2>
          <button
            type="button"
            onClick={closeAndReset}
            aria-label="Fechar sacola"
            className="w-9 h-9 rounded-full hover:bg-[#F5F5F7] flex items-center justify-center text-[#1D1D1F] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {step === 'done' ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#DCFCE7] flex items-center justify-center text-[#15803D]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-2xl font-bold text-[#1D1D1F]">
                  Pedido #{orderNumber}
                </h3>
                <p className="text-sm text-[#6E6E73]">
                  Obrigado, {customerName || 'cliente'}! Enviamos o resumo para{' '}
                  <span className="font-medium text-[#1D1D1F]">{customerEmail || 'seu e-mail'}</span>.
                </p>
              </div>
              <p className="text-xs text-[#6E6E73] pt-2">
                Forma de pagamento selecionada: {paymentMethod === 'pix' ? 'Pix (10% off)' : 'Cartão em até 12x sem juros'}.
              </p>
              <button
                type="button"
                onClick={closeAndReset}
                className="mt-4 px-6 py-2.5 rounded-full bg-[#1D1D1F] text-white text-sm font-medium hover:bg-[#333336] transition-colors cursor-pointer"
              >
                Continuar comprando
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-10 h-10 mx-auto text-[#A1A1A6]" />
              <p className="font-display text-base font-semibold text-[#1D1D1F]">Sua sacola está vazia</p>
              <p className="text-sm text-[#6E6E73]">
                Escolha seu próximo iPhone do XR ao 16 Pro Max para começar.
              </p>
              <button
                type="button"
                onClick={closeAndReset}
                className="mt-2 px-5 py-2.5 rounded-full bg-[#0071E3] text-white text-sm font-medium hover:bg-[#0077ED] transition-colors cursor-pointer"
              >
                Explorar catálogo
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="checkout-form" onSubmit={handleFinishOrder} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="chk-name" className="block text-xs font-semibold text-[#1D1D1F]">
                  Nome completo
                </label>
                <input
                  id="chk-name"
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex.: Mariana Silva"
                  className="w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0071E3]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="chk-email" className="block text-xs font-semibold text-[#1D1D1F]">
                  E-mail para confirmação
                </label>
                <input
                  id="chk-email"
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0071E3]"
                />
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold text-[#1D1D1F]">Forma de pagamento</p>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('pix')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'pix'
                        ? 'border-[#0071E3] bg-[#0071E3]/5'
                        : 'border-[#E5E5E7] hover:border-[#A1A1A6]'
                    }`}
                  >
                    <div className="flex justify-between text-sm font-semibold text-[#1D1D1F]">
                      <span>Pix (10% de desconto)</span>
                      <span className="tabular-nums">{formatBRL(subtotalPix)}</span>
                    </div>
                    <p className="text-xs text-[#6E6E73] mt-0.5">Aprovação imediata e envio prioritário.</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-[#0071E3] bg-[#0071E3]/5'
                        : 'border-[#E5E5E7] hover:border-[#A1A1A6]'
                    }`}
                  >
                    <div className="flex justify-between text-sm font-semibold text-[#1D1D1F]">
                      <span>Cartão de crédito</span>
                      <span className="tabular-nums">{formatBRL(subtotalFull)}</span>
                    </div>
                    <p className="text-xs text-[#6E6E73] mt-0.5 tabular-nums">
                      Até {formatInstallment(subtotalFull, 12)} sem juros.
                    </p>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <>
              <ul className="divide-y divide-[#F0F0F2]">
                {items.map((item) => (
                  <li key={item.key} className="py-4 first:pt-0 flex gap-3.5">
                    <div className="w-20 h-20 rounded-xl bg-[#F5F5F7] overflow-hidden flex items-center justify-center shrink-0">
                      <IphoneDeviceArt color={item.color} layout={item.cameraLayout} modelId={item.modelId} size="sm" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-semibold text-[#1D1D1F] truncate">
                          {item.modelName}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remover ${item.modelName}`}
                          className="text-[#A1A1A6] hover:text-[#DC2626] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#6E6E73]">
                        {item.color.name} · {item.storage.size}
                        {item.warranty ? ' · +Care 12m' : ''}
                      </p>
                      <div className="pt-1 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#E5E5E7] rounded-full">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label="Diminuir quantidade"
                            className="w-7 h-7 flex items-center justify-center text-[#1D1D1F] hover:bg-[#F5F5F7] rounded-l-full cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label="Aumentar quantidade"
                            className="w-7 h-7 flex items-center justify-center text-[#1D1D1F] hover:bg-[#F5F5F7] rounded-r-full cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-[#1D1D1F] tabular-nums">
                          {formatBRL(
                            (item.storage.pricePix + (item.warranty ? WARRANTY_PRICE : 0)) * item.quantity
                          )}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* CEP calculator */}
              <form onSubmit={handleCalcShipping} className="pt-4 border-t border-[#E5E5E7] space-y-2">
                <label htmlFor="cep-input" className="block text-xs font-semibold text-[#1D1D1F]">
                  Calcular prazo de entrega
                </label>
                <div className="flex gap-2">
                  <input
                    id="cep-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={9}
                    value={cep}
                    onChange={(e) => setCep(e.target.value)}
                    placeholder="00000-000"
                    className="flex-1 rounded-xl border border-[#D2D2D7] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#0071E3]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#F5F5F7] text-xs font-semibold text-[#1D1D1F] hover:bg-[#E5E5E7] transition-colors cursor-pointer"
                  >
                    Calcular
                  </button>
                </div>
                {shippingMsg && <p className="text-xs text-[#15803D]">{shippingMsg}</p>}
              </form>
            </>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && step !== 'done' && (
          <div className="px-6 py-5 border-t border-[#E5E5E7] bg-[#FAFAFB] space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-[#6E6E73]">Total no Pix</span>
                <span className="font-display text-lg font-bold text-[#1D1D1F] tabular-nums">
                  {formatBRL(subtotalPix)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#6E6E73] tabular-nums">
                <span>Ou parcelado sem juros</span>
                <span>{formatInstallment(subtotalFull, 12)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 rounded-full bg-[#0071E3] text-white text-sm font-semibold hover:bg-[#0077ED] transition-colors cursor-pointer"
              >
                Finalizar compra
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 rounded-full border border-[#D2D2D7] text-sm font-medium text-[#1D1D1F] hover:bg-white transition-colors cursor-pointer"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 py-3 rounded-full bg-[#0071E3] text-white text-sm font-semibold hover:bg-[#0077ED] transition-colors cursor-pointer"
                >
                  Confirmar pedido
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
