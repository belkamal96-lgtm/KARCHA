import React, { useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import {
  CUSTOM_MAX_COINS,
  CUSTOM_MIN_COINS,
  calculateCustomPrice,
  formatCoins,
  formatPriceSpaced,
} from '../lib/coins';
import {
  BackspaceKeyIcon,
  HelpCircleIcon,
  ShieldCheckIcon,
  TikTokCoinIcon,
  WhiteButtonSpinner,
} from './Icons';

interface CustomCoinsSheetProps {
  rawValue: string;
  onChangeRawValue: (next: string) => void;
  onBack: () => void;
  onOpenHelp: () => void;
  onRecharge: () => void;
  isSubmitting: boolean;
}

const KEYPAD_ROWS = [
  ['1', '2', '3', 'BACK'],
  ['4', '5', '6', '000'],
  ['7', '8', '9', '0'],
] as const;

export function CustomCoinsSheet({
  rawValue,
  onChangeRawValue,
  onBack,
  onOpenHelp,
  onRecharge,
  isSubmitting,
}: CustomCoinsSheetProps) {
  const numericValue = rawValue ? parseInt(rawValue, 10) : 0;
  const price = calculateCustomPrice(numericValue);
  const isTooLow = numericValue > 0 && numericValue < CUSTOM_MIN_COINS;
  const isTooHigh = numericValue > CUSTOM_MAX_COINS;
  const isValid = numericValue >= CUSTOM_MIN_COINS && numericValue <= CUSTOM_MAX_COINS;

  const appendDigits = (digits: string) => {
    if (isSubmitting) return;
    if (!rawValue && (digits === '0' || digits === '000')) return;
    const candidate = `${rawValue}${digits}`;
    if (candidate.length > 7) return;
    onChangeRawValue(candidate);
  };

  const handleBackspace = () => {
    if (isSubmitting) return;
    if (!rawValue) return;
    onChangeRawValue(rawValue.slice(0, -1));
  };

  // Keyboard support on desktop while keeping the exact touch keypad
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isSubmitting) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        appendDigits(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter' && isValid) {
        e.preventDefault();
        onRecharge();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="flex flex-col h-full bg-white animate-view-right">
      {/* Header */}
      <header className="relative flex items-center justify-center h-[52px] px-2 border-b border-[#F1F1F2] shrink-0">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          aria-label="Back to Get Coins"
          className="absolute left-2 w-[40px] h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all"
        >
          <ChevronLeft size={24} className="text-[#161823]" strokeWidth={2.2} />
        </button>
        <h1 className="text-[17px] font-bold text-[#161823] tracking-[-0.015em]">Custom</h1>
        <button
          type="button"
          onClick={onOpenHelp}
          aria-label="Help"
          className="absolute right-2.5 w-[40px] h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all"
        >
          <HelpCircleIcon size={22} />
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col px-4 pt-5 overflow-y-auto">
        {/* Coin Amount Input Display Box */}
        <div
          className={`h-[50px] rounded-[4px] border bg-white px-3.5 flex items-center gap-2.5 transition-colors ${
            isTooLow || isTooHigh ? 'border-[#FE2C55]/70' : 'border-[#E3E3E4]'
          }`}
        >
          <TikTokCoinIcon size={20} className="shrink-0" />
          <div className="flex items-center min-w-0 text-[20px] leading-none">
            {rawValue ? (
              <>
                <span className="font-semibold text-[#161823] tabular-nums tracking-[-0.01em]">
                  {formatCoins(numericValue)}
                </span>
                <span className="inline-block w-[1.5px] h-[22px] bg-[#161823] ml-[2px] animate-caret-blink" />
              </>
            ) : (
              <span className="font-medium text-[#B0B1B5] tabular-nums tracking-[-0.01em]">
                30 - 2,500,000
              </span>
            )}
          </div>
        </div>

        {/* Validation / Price Preview Line directly under input */}
        <div className="min-h-[26px] pt-1.5 flex items-center">
          {isTooLow && (
            <span className="text-[12.5px] text-[#FE2C55] font-medium">Minimum: 30 Coins</span>
          )}
          {isTooHigh && (
            <span className="text-[12.5px] text-[#FE2C55] font-medium">
              Maximum: 2,500,000 Coins
            </span>
          )}
          {isValid && (
            <span className="text-[13px] text-[#73747B] tabular-nums">
              {formatPriceSpaced(price)}
            </span>
          )}
        </div>

        {/* Custom 4x3 Numeric Keypad matching video */}
        <div className="mt-2 flex flex-col gap-2">
          {KEYPAD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="grid grid-cols-4 gap-2">
              {row.map((key) => {
                if (key === 'BACK') {
                  return (
                    <button
                      key="BACK"
                      type="button"
                      onClick={handleBackspace}
                      aria-label="Backspace"
                      className="h-[46px] rounded-[4px] bg-[#F8F8F8] hover:bg-[#EFEFF1] active:bg-[#E2E2E5] active:scale-[0.96] flex items-center justify-center transition-all duration-100"
                    >
                      <BackspaceKeyIcon />
                    </button>
                  );
                }
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => appendDigits(key)}
                    className="h-[46px] rounded-[4px] bg-[#F8F8F8] hover:bg-[#EFEFF1] active:bg-[#E2E2E5] active:scale-[0.96] flex items-center justify-center text-[18.5px] font-medium text-[#161823] tabular-nums transition-all duration-100"
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Total & Recharge Bar */}
      <div className="shrink-0 bg-white border-t border-[#F1F1F2] px-4 pt-3 pb-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[16px] font-bold text-[#161823]">Total</span>
          <span className="text-[17px] font-bold text-[#161823] tabular-nums">
            {isValid ? formatPriceSpaced(price) : '$ 0'}
          </span>
        </div>

        <button
          type="button"
          onClick={onRecharge}
          disabled={!isValid || isSubmitting}
          className={`w-full h-[46px] rounded-[6px] flex items-center justify-center gap-1.5 text-[15.5px] font-semibold transition-all duration-150 ${
            isValid
              ? 'bg-[#FE2C55] text-white hover:bg-[#ee264d] active:scale-[0.985]'
              : 'bg-[#F1F1F2] text-[#B0B1B5] cursor-not-allowed'
          }`}
        >
          {isSubmitting ? (
            <WhiteButtonSpinner />
          ) : (
            <>
              <ShieldCheckIcon
                size={18}
                color={isValid ? '#FFFFFF' : '#B0B1B5'}
                strokeWidth={2}
              />
              <span>Recharge</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
