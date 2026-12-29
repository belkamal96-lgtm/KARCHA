import React from 'react';
import { ChevronLeft, ChevronRight, CreditCard, Pencil } from 'lucide-react';
import { formatPriceTight } from '../lib/coins';
import {
  AmexCardBadge,
  HelpCircleIcon,
  PayPalBadge,
  ShieldCheckIcon,
  TikTokDotsLoader,
  WhiteButtonSpinner,
} from './Icons';

import { ProfileAvatar, TikTokProfile } from './ProfileAvatar';

export type PaymentMethodId = 'amex' | 'paypal' | null;

interface OrderSummarySheetProps {
  coins: number;
  totalPrice: number;
  profile: TikTokProfile | null;
  fallbackUsername: string;
  selectedMethod: PaymentMethodId;
  onSelectMethod: (method: PaymentMethodId) => void;
  onBack: () => void;
  onOpenHelp: () => void;
  onOpenSecure: () => void;
  onOpenAddCard: () => void;
  onEditCard: () => void;
  onPayNow: () => void;
  showProcessingModal: boolean;
}

export function OrderSummarySheet({
  coins,
  totalPrice,
  profile,
  fallbackUsername,
  selectedMethod,
  onSelectMethod,
  onBack,
  onOpenHelp,
  onOpenSecure,
  onOpenAddCard,
  onEditCard,
  onPayNow,
  showProcessingModal,
}: OrderSummarySheetProps) {
  const formattedTotal = formatPriceTight(totalPrice);
  const canPay = selectedMethod !== null && !showProcessingModal;
  const cleanFallback = fallbackUsername.trim().replace(/^@+/, '');
  const displayName =
    profile?.nickname || profile?.username || cleanFallback || 'road.master29';

  return (
    <div className="relative flex flex-col h-full bg-white animate-view-right">
      {/* Header */}
      <header className="relative flex items-center justify-center h-[52px] px-2 border-b border-[#F1F1F2] shrink-0">
        <button
          type="button"
          onClick={onBack}
          disabled={showProcessingModal}
          aria-label="Back"
          className="absolute left-2 w-[40px] h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all"
        >
          <ChevronLeft size={24} className="text-[#161823]" strokeWidth={2.2} />
        </button>
        <h1 className="text-[17px] font-bold text-[#161823] tracking-[-0.015em]">
          Order summary
        </h1>
        <button
          type="button"
          onClick={onOpenHelp}
          disabled={showProcessingModal}
          aria-label="Help"
          className="absolute right-2.5 w-[40px] h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all"
        >
          <HelpCircleIcon size={22} />
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto overscroll-contain pb-4">
        {/* Green Secure payment banner */}
        <button
          type="button"
          onClick={onOpenSecure}
          className="w-full py-2 px-4 flex items-center justify-center gap-1 transition-opacity active:opacity-75"
          style={{
            background:
              'linear-gradient(90deg, rgba(242,251,246,0) 0%, #EDF9F2 18%, #EDF9F2 82%, rgba(242,251,246,0) 100%)',
          }}
        >
          <ShieldCheckIcon size={14} color="#00A854" strokeWidth={2.1} />
          <span className="text-[12.5px] font-medium text-[#00A854] leading-none">
            Secure payment
          </span>
          <ChevronRight size={14} className="text-[#00A854] -ml-0.5" strokeWidth={2.2} />
        </button>

        {/* Account & Amount Block */}
        <div className="px-4 pt-3.5 pb-4 border-b border-[#F1F1F2] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[15px] text-[#161823]">Account</span>
            <div className="flex items-center gap-1.5 min-w-0 max-w-[68%]">
              <ProfileAvatar
                profile={profile}
                fallbackName={displayName}
                size={24}
              />
              <span className="text-[14px] font-semibold text-[#161823] truncate">
                {displayName}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            {/* Matches video's exact format: "2000000 Coins" */}
            <span className="text-[15.5px] font-bold text-[#161823] tabular-nums">
              {coins} Coins
            </span>
            <span className="text-[15.5px] font-bold text-[#161823] tabular-nums">
              {formattedTotal}
            </span>
          </div>
        </div>

        {/* Payment method list */}
        <div className="px-4 pt-4">
          <h2 className="text-[13px] text-[#73747B] font-medium mb-2">Payment method</h2>

          <div className="divide-y divide-[#F1F1F2]">
            {/* Add Credit Or Debit Card */}
            <button
              type="button"
              onClick={onOpenAddCard}
              disabled={showProcessingModal}
              className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAFB] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-[34px] h-[22px] rounded-[3px] border border-[#C6C7CD] bg-[#FAFAFB] flex items-center justify-center shrink-0">
                  <CreditCard size={14} className="text-[#55575E]" strokeWidth={1.8} />
                </div>
                <span className="text-[15px] font-medium text-[#161823] truncate">
                  Add Credit Or Debit Card
                </span>
              </div>
              <ChevronRight size={17} className="text-[#8E9099] shrink-0" />
            </button>

            {/* Saved Amex Card row */}
            <div
              role="radio"
              aria-checked={selectedMethod === 'amex'}
              tabIndex={0}
              onClick={() => !showProcessingModal && onSelectMethod('amex')}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !showProcessingModal) {
                  e.preventDefault();
                  onSelectMethod('amex');
                }
              }}
              className="w-full py-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAFAFB] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <AmexCardBadge />
                <span className="text-[15px] font-medium text-[#161823] tabular-nums tracking-[0.01em] truncate">
                  **** **** **** 1005
                </span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  aria-label="Edit saved card"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!showProcessingModal) onEditCard();
                  }}
                  className="w-[28px] h-[28px] flex items-center justify-center rounded-full hover:bg-black/5 transition-colors"
                >
                  <Pencil size={15} className="text-[#161823]" strokeWidth={1.8} />
                </button>
                <span
                  className={`w-[20px] h-[20px] rounded-full flex items-center justify-center border-[1.75px] transition-all duration-150 ${
                    selectedMethod === 'amex'
                      ? 'border-[#FE2C55]'
                      : 'border-[#C6C7CD] bg-white'
                  }`}
                >
                  {selectedMethod === 'amex' && (
                    <span className="w-[10.5px] h-[10.5px] rounded-full bg-[#FE2C55]" />
                  )}
                </span>
              </div>
            </div>

            {/* PayPal row */}
            <div
              role="radio"
              aria-checked={selectedMethod === 'paypal'}
              tabIndex={0}
              onClick={() => !showProcessingModal && onSelectMethod('paypal')}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !showProcessingModal) {
                  e.preventDefault();
                  onSelectMethod('paypal');
                }
              }}
              className="w-full py-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAFAFB] transition-colors"
            >
              <div className="flex items-center gap-3">
                <PayPalBadge />
                <span className="text-[15px] font-medium text-[#161823]">PayPal</span>
              </div>

              <span
                className={`w-[20px] h-[20px] rounded-full flex items-center justify-center border-[1.75px] transition-all duration-150 ${
                  selectedMethod === 'paypal'
                    ? 'border-[#FE2C55]'
                    : 'border-[#C6C7CD] bg-white'
                }`}
              >
                {selectedMethod === 'paypal' && (
                  <span className="w-[10.5px] h-[10.5px] rounded-full bg-[#FE2C55]" />
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Terms + Total + Pay now Bar */}
      <div className="shrink-0 bg-white border-t border-[#F1F1F2] px-4 pt-2.5 pb-4">
        <div className="text-[11.5px] leading-[15.5px] text-[#73747B] space-y-2 mb-3">
          <p>
            By tapping <strong className="font-semibold text-[#161823]">Pay now</strong> to make a
            purchase, you acknowledge that you are purchasing a limited license to access this
            virtual item subject to our{' '}
            <strong className="font-semibold text-[#161823]">Virtual Items Policy</strong>. By using
            any amount of Coins within 14 days after the purchase, you acknowledge and confirm that
            you will no longer be eligible for a refund.
          </p>
          <p>
            To assess your tax rate in accordance with our{' '}
            <strong className="font-semibold text-[#161823]">Privacy Policy</strong>, TikTok
            detected that your location is{' '}
            <strong className="font-semibold text-[#161823]">
              United States, Plainfield, Union, New Jersey
            </strong>
            .
          </p>
        </div>

        <div className="flex items-center justify-between mb-3">
          <span className="text-[16px] font-bold text-[#161823]">Total</span>
          <span className="text-[17px] font-bold text-[#161823] tabular-nums">
            {formattedTotal}
          </span>
        </div>

        <button
          type="button"
          onClick={onPayNow}
          disabled={!canPay && !showProcessingModal}
          className={`w-full h-[46px] rounded-[6px] flex items-center justify-center gap-1.5 text-[15.5px] font-semibold transition-all duration-150 ${
            selectedMethod
              ? 'bg-[#FE2C55] text-white hover:bg-[#ee264d] active:scale-[0.985]'
              : 'bg-[#F1F1F2] text-[#B0B1B5] cursor-not-allowed'
          }`}
        >
          {showProcessingModal ? (
            <WhiteButtonSpinner />
          ) : (
            <>
              <ShieldCheckIcon
                size={18}
                color={selectedMethod ? '#FFFFFF' : '#B0B1B5'}
                strokeWidth={2}
              />
              <span>Pay now</span>
            </>
          )}
        </button>
      </div>

      {/* Exact Dark Processing Modal Toast Overlay (frames 00:13 - 00:14) */}
      {showProcessingModal && (
        <div className="absolute inset-0 z-30 flex items-center justify-center px-10 pointer-events-auto animate-fade-in">
          <div className="bg-[#4D4E51]/95 rounded-[10px] px-7 py-5 flex flex-col items-center gap-3 shadow-xl animate-modal-pop max-w-[260px] w-full">
            <TikTokDotsLoader darkSurface scale={1.15} />
            <p className="text-[13.5px] text-white text-center leading-[19px] font-medium">
              Payment processing. Please don&apos;t close this page.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
