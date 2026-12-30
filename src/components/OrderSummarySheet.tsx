import React from 'react';
import { ChevronLeft, Wallet } from 'lucide-react';
import { formatCoins, formatPriceTight, formatUsdBalance } from '../lib/coins';
import {
  HelpCircleIcon,
  ShieldCheckIcon,
  TikTokCoinIcon,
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
    <div className="relative flex flex-col h-full bg-[#F7F8FA] animate-view-right">
      {/* Header */}
      <header className="relative flex items-center justify-center h-[52px] px-2 bg-white/95 backdrop-blur-md border-b border-[#ECEEF2] shrink-0">
        <button
          type="button"
          onClick={onBack}
          disabled={showProcessingModal}
          aria-label="Back"
          className="absolute left-2 w-[44px] h-[44px] flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all"
        >
          <ChevronLeft size={24} className="text-[#161823]" strokeWidth={2.2} />
        </button>
        <h1 className="font-display text-[16.5px] font-bold text-[#161823] tracking-[-0.015em]">
          Exchange summary
        </h1>
        <button
          type="button"
          onClick={onOpenHelp}
          disabled={showProcessingModal}
          aria-label="Help"
          className="absolute right-2 w-[44px] h-[44px] flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all"
        >
          <HelpCircleIcon size={21} />
        </button>
      </header>

      {/* Scrollable Body (no top Total balance box) */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-4 space-y-3.5">
        {/* Recipient & Coins Card */}
        <div className="rounded-[18px] bg-white border border-[#E8EAF0] shadow-[0_1px_2px_rgba(16,24,40,0.03)] px-4 py-4 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[14px] text-[#6E7280]">Account</span>
            <div className="flex items-center gap-2 min-w-0 max-w-[68%]">
              <ProfileAvatar profile={profile} fallbackName={displayName} size={26} />
              <span className="text-[14px] font-semibold text-[#161823] truncate">
                {displayName}
              </span>
            </div>
          </div>

          <div className="border-t border-[#F1F2F6] pt-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-[15px] font-bold text-[#161823] tabular-nums">
              <TikTokCoinIcon size={17} />
              <span>{formatCoins(coins)} Coins</span>
            </div>
            <span className="font-display text-[16px] font-bold text-[#161823] tabular-nums">
              {formattedTotal}
            </span>
          </div>
        </div>

        {/* Funding Source */}
        <div>
          <h2 className="text-[12.5px] text-[#6E7280] font-semibold mb-2 px-0.5">
            Exchange from
          </h2>
          <div className="rounded-[16px] bg-white border-[1.5px] border-[#FE2C55] shadow-[0_6px_18px_-10px_rgba(254,44,85,0.4)] px-3.5 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-[40px] h-[40px] rounded-[12px] bg-[#13151C] text-white flex items-center justify-center shrink-0">
                <Wallet size={18} strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <div className="text-[14px] font-bold text-[#161823] leading-tight">
                  TikTok Balance (USD)
                </div>
                <div className="text-[12px] text-[#6E7280] tabular-nums mt-0.5 truncate">
                  {formatUsdBalance(usdBalance)} available
                </div>
              </div>
            </div>

            <span className="w-[20px] h-[20px] rounded-full border-[1.75px] border-[#FE2C55] flex items-center justify-center shrink-0">
              <span className="w-[10px] h-[10px] rounded-full bg-[#FE2C55]" />
            </span>
          </div>
        </div>

        {/* Balance Deduction Breakdown */}
        <div className="rounded-[18px] bg-white border border-[#E8EAF0] shadow-[0_1px_2px_rgba(16,24,40,0.03)] px-4 py-3.5 space-y-2.5 text-[13.5px]">
          <div className="flex items-center justify-between">
            <span className="text-[#6E7280]">Current balance</span>
            <span className="font-medium text-[#161823] tabular-nums">
              {formatUsdBalance(usdBalance)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#6E7280]">Exchange deduction</span>
            <span className="font-semibold text-[#FE2C55] tabular-nums">
              -{formattedTotal}
            </span>
          </div>
          <div className="pt-2.5 border-t border-[#F1F2F6] flex items-center justify-between">
            <span className="font-semibold text-[#161823]">Balance after exchange</span>
            <span className="font-display font-bold text-[#009F51] tabular-nums">
              {formatUsdBalance(remaining)}
            </span>
          </div>
          <div className="pt-2.5 border-t border-[#F1F2F6] flex items-center justify-between">
            <span className="text-[#6E7280]">Estimated time</span>
            <span className="font-semibold text-[#161823]">45 minutes</span>
          </div>
        </div>

        {!hasEnoughBalance && (
          <p className="px-1 text-[12.5px] text-[#FE2C55] font-medium">
            Your TikTok USD balance is not enough for this exchange.
          </p>
        )}
      </div>

      {/* Bottom Summary + Exchange now Bar */}
      <div className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#ECEEF2] px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <p className="text-[11.5px] leading-[16px] text-[#6E7280] mb-3">
          By tapping <strong className="font-semibold text-[#161823]">Exchange now</strong>, the
          USD total is deducted from your TikTok Balance and sent as{' '}
          <strong className="font-semibold text-[#161823]">{formatCoins(coins)} Coins</strong> to{' '}
          <strong className="font-semibold text-[#161823]">{displayName}</strong>.
        </p>

        <div className="flex items-center justify-between mb-3">
          <span className="text-[15px] font-semibold text-[#6E7280]">Total</span>
          <span className="font-display text-[19px] font-extrabold text-[#161823] tabular-nums tracking-[-0.02em]">
            {formattedTotal}
          </span>
        </div>

        <button
          type="button"
          onClick={onConfirmExchange}
          disabled={!canConfirm && !showProcessingModal}
          className={`w-full h-[50px] rounded-[14px] flex items-center justify-center gap-2 font-display text-[15.5px] font-bold transition-all duration-150 ${
            hasEnoughBalance
              ? 'bg-[#FE2C55] text-white shadow-[0_8px_20px_-8px_rgba(254,44,85,0.65)] hover:bg-[#e9224a] active:scale-[0.985]'
              : 'bg-[#ECEEF2] text-[#A2A6B3] cursor-not-allowed'
          }`}
        >
          {showProcessingModal ? (
            <WhiteButtonSpinner />
          ) : (
            <>
              <ShieldCheckIcon
                size={18}
                color={hasEnoughBalance ? '#FFFFFF' : '#A2A6B3'}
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
          <div className="bg-[#1C1E26]/95 backdrop-blur-md rounded-[16px] px-7 py-5 flex flex-col items-center gap-3 shadow-2xl animate-modal-pop max-w-[260px] w-full border border-white/10">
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
