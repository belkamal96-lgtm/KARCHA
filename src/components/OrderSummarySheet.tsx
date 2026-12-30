import React from 'react';
import { ChevronLeft, Wallet } from 'lucide-react';
import { formatPriceTight, formatUsdBalance } from '../lib/coins';
import {
  HelpCircleIcon,
  ShieldCheckIcon,
  TikTokDotsLoader,
  WhiteButtonSpinner,
} from './Icons';
import { ProfileAvatar, TikTokProfile } from './ProfileAvatar';

interface OrderSummarySheetProps {
  coins: number;
  totalPrice: number;
  usdBalance: number;
  profile: TikTokProfile | null;
  fallbackUsername: string;
  onBack: () => void;
  onOpenHelp: () => void;
  onConfirmExchange: () => void;
  showProcessingModal: boolean;
}

export function OrderSummarySheet({
  coins,
  totalPrice,
  usdBalance,
  profile,
  fallbackUsername,
  onBack,
  onOpenHelp,
  onConfirmExchange,
  showProcessingModal,
}: OrderSummarySheetProps) {
  const formattedTotal = formatPriceTight(totalPrice);
  const remaining = Math.max(0, Math.round((usdBalance - totalPrice) * 100) / 100);
  const hasEnoughBalance = totalPrice <= usdBalance;
  const canConfirm = hasEnoughBalance && !showProcessingModal;
  const cleanFallback = fallbackUsername.trim().replace(/^@+/, '');
  const displayName =
    profile?.nickname || profile?.username || cleanFallback || 'Recipient';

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
          Exchange summary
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
        {/* Account & Amount Block */}
        <div className="px-4 pt-4 pb-4 border-b border-[#F1F1F2] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[15px] text-[#161823]">Account</span>
            <div className="flex items-center gap-1.5 min-w-0 max-w-[68%]">
              <ProfileAvatar profile={profile} fallbackName={displayName} size={24} />
              <span className="text-[14px] font-semibold text-[#161823] truncate">
                {displayName}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[15.5px] font-bold text-[#161823] tabular-nums">
              {coins} Coins
            </span>
            <span className="text-[15.5px] font-bold text-[#161823] tabular-nums">
              {formattedTotal}
            </span>
          </div>
        </div>

        {/* Funding Source: TikTok USD Balance */}
        <div className="px-4 pt-4">
          <h2 className="text-[13px] text-[#73747B] font-medium mb-2.5">Exchange from</h2>

          <div className="rounded-[8px] bg-[#F8F8F8] ring-[1.5px] ring-[#FE2C55] px-3.5 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-[36px] h-[36px] rounded-[8px] bg-[#EDF9F2] text-[#00A854] flex items-center justify-center shrink-0">
                <Wallet size={19} strokeWidth={2.1} />
              </div>
              <div className="min-w-0">
                <div className="text-[14.5px] font-bold text-[#161823] leading-tight">
                  TikTok Balance (USD)
                </div>
                <div className="text-[12.5px] text-[#73747B] tabular-nums mt-0.5 truncate">
                  {formatUsdBalance(usdBalance)} available
                </div>
              </div>
            </div>

            <span className="w-[20px] h-[20px] rounded-full border-[1.75px] border-[#FE2C55] flex items-center justify-center shrink-0">
              <span className="w-[10.5px] h-[10.5px] rounded-full bg-[#FE2C55]" />
            </span>
          </div>

          {/* Live Deduction Breakdown */}
          <div className="mt-4 rounded-[8px] border border-[#F1F1F2] px-3.5 py-3 space-y-2 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-[#73747B]">Current USD balance</span>
              <span className="font-medium text-[#161823] tabular-nums">
                {formatUsdBalance(usdBalance)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#73747B]">Exchange deduction</span>
              <span className="font-semibold text-[#FE2C55] tabular-nums">
                -{formattedTotal}
              </span>
            </div>
            <div className="pt-2 border-t border-[#F1F1F2] flex items-center justify-between">
              <span className="font-semibold text-[#161823]">Balance after exchange</span>
              <span className="font-bold text-[#00A854] tabular-nums">
                {formatUsdBalance(remaining)}
              </span>
            </div>
          </div>

          {!hasEnoughBalance && (
            <p className="mt-3 text-[12.5px] text-[#FE2C55] font-medium">
              Your TikTok USD balance is not enough for this exchange.
            </p>
          )}
        </div>
      </div>

      {/* Bottom Summary + Exchange now Bar */}
      <div className="shrink-0 bg-white border-t border-[#F1F1F2] px-4 pt-3 pb-4">
        <p className="text-[11.5px] leading-[15.5px] text-[#73747B] mb-3">
          By tapping <strong className="font-semibold text-[#161823]">Exchange now</strong>, the
          USD total will be deducted directly from your TikTok Balance and sent as{' '}
          <strong className="font-semibold text-[#161823]">{coins} Coins</strong> to{' '}
          <strong className="font-semibold text-[#161823]">{displayName}</strong>.
        </p>

        <div className="flex items-center justify-between mb-3">
          <span className="text-[16px] font-bold text-[#161823]">Total</span>
          <span className="text-[17px] font-bold text-[#161823] tabular-nums">
            {formattedTotal}
          </span>
        </div>

        <button
          type="button"
          onClick={onConfirmExchange}
          disabled={!canConfirm && !showProcessingModal}
          className={`w-full h-[46px] rounded-[6px] flex items-center justify-center gap-1.5 text-[15.5px] font-semibold transition-all duration-150 ${
            hasEnoughBalance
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
                color={hasEnoughBalance ? '#FFFFFF' : '#B0B1B5'}
                strokeWidth={2}
              />
              <span>Exchange now</span>
            </>
          )}
        </button>
      </div>

      {/* Dark Processing Modal Toast Overlay */}
      {showProcessingModal && (
        <div className="absolute inset-0 z-30 flex items-center justify-center px-10 pointer-events-auto animate-fade-in">
          <div className="bg-[#4D4E51]/95 rounded-[10px] px-7 py-5 flex flex-col items-center gap-3 shadow-xl animate-modal-pop max-w-[260px] w-full">
            <TikTokDotsLoader darkSurface scale={1.15} />
            <p className="text-[13.5px] text-white text-center leading-[19px] font-medium">
              Exchanging USD balance. Please don&apos;t close this page.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
