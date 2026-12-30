import React, { useRef, useState } from 'react';
import { ArrowRight, ChevronRight, Clock, Download, Info, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  CoinPackage,
  PRESET_PACKAGES,
  TransactionRecord,
  calculateCustomPrice,
  formatCoins,
  formatPriceSpaced,
  formatPriceTight,
} from '../lib/coins';
import {
  HelpCircleIcon,
  TikTokCoinIcon,
  WhiteButtonSpinner,
} from './Icons';
import { ProfileAvatar, TikTokProfile } from './ProfileAvatar';
import { BalanceDeductionEvent, UsdBalanceBar } from './UsdBalanceBar';

interface GetCoinsSheetProps {
  usdBalance: number;
  deduction: BalanceDeductionEvent | null;
  balanceFlash: boolean;
  transactions: TransactionRecord[];
  usernameInput: string;
  onChangeUsername: (value: string) => void;
  onClearUsername: () => void;
  onLookupNow: () => void;
  profile: TikTokProfile | null;
  profileLoading: boolean;
  profileError: string | null;
  selectedPackage: CoinPackage | null;
  isCustomActive: boolean;
  customRaw: string;
  onSelectPackage: (pkg: CoinPackage) => void;
  onActivateCustom: () => void;
  onChangeCustomRaw: (value: string) => void;
  onExchange: () => void;
  onSelectTransaction: (tx: TransactionRecord) => void;
  onOpenInfo: (topic: 'help' | 'balance' | 'savings') => void;
  isSubmitting: boolean;
}

export function GetCoinsSheet({
  usdBalance,
  deduction,
  balanceFlash,
  transactions,
  usernameInput,
  onChangeUsername,
  onClearUsername,
  onLookupNow,
  profile,
  profileLoading,
  profileError,
  selectedPackage,
  isCustomActive,
  customRaw,
  onSelectPackage,
  onActivateCustom,
  onChangeCustomRaw,
  onExchange,
  onSelectTransaction,
  onOpenInfo,
  isSubmitting,
}: GetCoinsSheetProps) {
  const [pressedTile, setPressedTile] = useState<string | null>(null);
  const customInputRef = useRef<HTMLInputElement | null>(null);
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const formatTxTime = (ts: number) => {
    const date = new Date(ts);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    if (isToday) return `Today, ${timeStr}`;
    return `${date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })}, ${timeStr}`;
  };

  const handleTilePress = (id: string, cb: () => void) => {
    setPressedTile(id);
    window.setTimeout(() => setPressedTile(null), 150);
    cb();
  };

  const handleCustomTileClick = () => {
    onActivateCustom();
    window.setTimeout(() => {
      customInputRef.current?.focus();
    }, 30);
  };

  const handleCustomInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/[^\d]/g, '').replace(/^0+/, '');
    if (digitsOnly.length > 10) return;
    onChangeCustomRaw(digitsOnly);
  };

  const customCoins = customRaw ? parseInt(customRaw, 10) : 0;
  const customPrice = calculateCustomPrice(customCoins);

  const activePrice = isCustomActive ? customPrice : (selectedPackage?.price ?? 0);
  const hasValidSelection = isCustomActive ? customCoins >= 1 : Boolean(selectedPackage);
  const isOverBalance = hasValidSelection && activePrice > usdBalance;
  const canExchange = hasValidSelection && !isOverBalance && !isSubmitting;

  return (
    <div className="flex flex-col h-full bg-[#F7F8FA] animate-view-left">
      {/* Minimal Frosted Header */}
      <header className="relative flex items-center justify-center h-[52px] px-4 bg-white/95 backdrop-blur-md border-b border-[#ECEEF2] shrink-0">
        {isInstallable && !isInstalled && (
          <button
            type="button"
            onClick={() => void install()}
            aria-label="Install app"
            className="absolute left-2 w-[44px] h-[44px] flex items-center justify-center rounded-full text-[#161823] hover:bg-black/5 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#161823]/20"
          >
            <Download size={19} strokeWidth={2} />
          </button>
        )}
        <h1 className="font-display text-[16.5px] font-bold text-[#161823] tracking-[-0.015em] whitespace-nowrap">
          Exchange Coins
        </h1>
        <button
          type="button"
          onClick={() => onOpenInfo('help')}
          aria-label="Help"
          className="absolute right-2 w-[44px] h-[44px] flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#161823]/20"
        >
          <HelpCircleIcon size={21} />
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto overscroll-contain pb-4">
        {/* Compact Sleek Balance Card */}
        <UsdBalanceBar
          usdBalance={usdBalance}
          deduction={deduction}
          flash={balanceFlash}
          onClick={() => onOpenInfo('balance')}
        />

        {/* Recipient Input */}
        <div className="px-4 pt-5">
          <label
            htmlFor="recipient-username"
            className="block text-[13px] font-semibold text-[#161823] mb-2 px-0.5"
          >
            Recipient
          </label>
          <div className="w-full h-[50px] rounded-[14px] bg-white border border-[#E6E8EE] shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus-within:border-[#161823]/35 focus-within:ring-4 focus-within:ring-[#161823]/[0.05] pl-3.5 pr-2.5 flex items-center gap-2 transition-all">
            <span className="text-[14.5px] font-semibold text-[#8A8F9D] select-none shrink-0">
              @
            </span>
            <input
              id="recipient-username"
              type="text"
              value={usernameInput}
              onChange={(e) => onChangeUsername(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onLookupNow();
                }
              }}
              placeholder="Enter TikTok username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={33}
              className="flex-1 min-w-0 bg-transparent text-[14.5px] font-medium text-[#161823] placeholder:text-[#9DA2AF] focus:outline-none"
            />
            {usernameInput && (
              <button
                type="button"
                onClick={onClearUsername}
                aria-label="Clear username"
                className="w-[24px] h-[24px] rounded-full bg-[#EBEDF2] hover:bg-[#DFE2E9] text-[#555A66] flex items-center justify-center shrink-0 transition-colors"
              >
                <X size={13} strokeWidth={2.4} />
              </button>
            )}
            <ProfileAvatar
              profile={profile}
              fallbackName={usernameInput}
              size={32}
              loading={profileLoading}
            />
          </div>

          {(profileLoading || profile?.nickname || profileError) && (
            <div className="mt-1.5 px-1 flex items-center justify-between text-[12px] leading-tight min-h-[16px]">
              {profileLoading ? (
                <span className="text-[#787E8C]">Looking up profile...</span>
              ) : profile ? (
                <span className="text-[#505663] truncate">
                  {profile.nickname}
                  {profile.username &&
                  profile.nickname.toLowerCase() !== profile.username.toLowerCase()
                    ? ` · @${profile.username}`
                    : ''}
                </span>
              ) : (
                <span className="text-[#FE2C55] font-medium">{profileError}</span>
              )}
            </div>
          )}
        </div>

        {/* Coin Packages Section */}
        <div className="px-4 pt-5">
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <h2 className="text-[13px] font-semibold text-[#161823]">Select coins</h2>
            <button
              type="button"
              onClick={() => onOpenInfo('savings')}
              className="flex items-center gap-1 text-[12px] font-medium text-[#6E7280] hover:text-[#161823] transition-colors whitespace-nowrap"
            >
              <span>USD to Coins</span>
              <Info size={13} strokeWidth={2} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {PRESET_PACKAGES.map((pkg) => {
              const isSelected = !isCustomActive && selectedPackage?.coins === pkg.coins;
              const isPressed = pressedTile === String(pkg.coins);
              return (
                <button
                  key={pkg.coins}
                  type="button"
                  onClick={() => handleTilePress(String(pkg.coins), () => onSelectPackage(pkg))}
                  className={`relative h-[70px] rounded-[14px] flex flex-col items-center justify-center gap-1.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FE2C55] ${
                    isSelected
                      ? 'bg-[#FFF5F7] border-[1.5px] border-[#FE2C55] shadow-[0_6px_16px_-8px_rgba(254,44,85,0.45)]'
                      : 'bg-white border border-[#E8EAF0] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:border-[#D2D6E0] hover:bg-[#FCFDFE]'
                  } ${isPressed ? 'scale-[0.96]' : ''}`}
                >
                  <div className="flex items-center gap-1">
                    <TikTokCoinIcon size={15} />
                    <span className="font-display text-[16px] font-bold text-[#161823] leading-none tabular-nums">
                      {formatCoins(pkg.coins)}
                    </span>
                  </div>
                  <span
                    className={`text-[11.5px] font-medium leading-none tabular-nums ${
                      isSelected ? 'text-[#D62448]' : 'text-[#6E7280]'
                    }`}
                  >
                    $ {pkg.label}
                  </span>
                </button>
              );
            })}

            {/* Inline Custom Coin Input */}
            {isCustomActive ? (
              <div
                onClick={() => customInputRef.current?.focus()}
                className="h-[70px] rounded-[14px] px-2 flex flex-col items-center justify-center gap-1.5 bg-[#FFF5F7] border-[1.5px] border-[#FE2C55] shadow-[0_6px_16px_-8px_rgba(254,44,85,0.45)] cursor-text transition-all"
              >
                <div className="flex items-center justify-center gap-1 w-full">
                  <TikTokCoinIcon size={14} className="shrink-0" />
                  <input
                    ref={customInputRef}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={customRaw ? formatCoins(customCoins) : ''}
                    onChange={handleCustomInput}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && canExchange) {
                        e.preventDefault();
                        onExchange();
                      }
                    }}
                    placeholder="Amount"
                    autoComplete="off"
                    aria-label="Custom coin amount"
                    className="w-full min-w-0 bg-transparent text-center font-display text-[15px] font-bold text-[#161823] placeholder:text-[#A4A8B4] placeholder:font-medium tabular-nums leading-none focus:outline-none"
                  />
                </div>
                <span className="text-[11px] font-medium text-[#D62448] leading-none tabular-nums truncate max-w-full">
                  {customCoins > 0 ? formatPriceSpaced(customPrice) : 'Type number'}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCustomTileClick}
                className="h-[70px] rounded-[14px] bg-white border border-dashed border-[#CFD3DE] hover:border-[#FE2C55]/60 hover:bg-[#FFF9FA] active:scale-[0.96] flex flex-col items-center justify-center gap-1 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FE2C55]"
              >
                <span className="font-display text-[14.5px] font-bold text-[#161823] leading-none">
                  Custom
                </span>
                <span className="text-[11px] font-medium text-[#7A7F8D] leading-none">
                  Any amount
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Transactions Section */}
        <div className="px-4 pt-6 pb-2">
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <h2 className="text-[13px] font-semibold text-[#161823]">Transactions</h2>
            {transactions.length > 0 && (
              <span className="text-[12px] font-medium text-[#6E7280] tabular-nums">
                {transactions.length} total
              </span>
            )}
          </div>

          {transactions.length === 0 ? (
            <div className="rounded-[16px] bg-white border border-[#E8EAF0] px-4 py-6 flex flex-col items-center justify-center text-center">
              <div className="w-[38px] h-[38px] rounded-full bg-[#F3F4F7] text-[#8E93A1] flex items-center justify-center mb-2">
                <Clock size={18} strokeWidth={1.9} />
              </div>
              <p className="text-[13px] font-semibold text-[#161823]">No exchanges yet</p>
              <p className="text-[12px] text-[#7A7F8D] mt-0.5">
                Completed coin exchanges appear here
              </p>
            </div>
          ) : (
            <div className="rounded-[16px] bg-white border border-[#E8EAF0] shadow-[0_1px_2px_rgba(16,24,40,0.03)] divide-y divide-[#F0F1F5] overflow-hidden">
              {transactions.map((tx) => {
                const displayName = tx.nickname || tx.username || 'Recipient';
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onSelectTransaction(tx)}
                    className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F9FAFC] active:bg-[#F2F4F7] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ProfileAvatar
                        profile={{
                          username: tx.username,
                          nickname: tx.nickname,
                          avatarUrl: tx.avatarUrl,
                        }}
                        fallbackName={displayName}
                        size={38}
                      />
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-[#161823] truncate leading-[19px]">
                          {displayName}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-[#6E7280] whitespace-nowrap leading-[15px]">
                          <TikTokCoinIcon size={11} className="shrink-0" />
                          <span className="tabular-nums font-medium">
                            {formatCoins(tx.coins)} Coins
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatTxTime(tx.timestamp)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="text-right">
                        <div className="font-display text-[13.5px] font-bold text-[#161823] tabular-nums leading-[18px]">
                          -{formatPriceTight(tx.usdAmount)}
                        </div>
                        <div className="text-[11px] text-[#009F51] font-medium leading-[15px]">
                          Sent
                        </div>
                      </div>
                      <ChevronRight size={15} className="text-[#C2C6D1]" strokeWidth={2} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#ECEEF2] px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {isOverBalance && (
          <p className="text-[12px] text-[#FE2C55] font-medium text-center mb-2">
            Insufficient TikTok USD balance
          </p>
        )}
        <button
          type="button"
          onClick={onExchange}
          disabled={!canExchange}
          className={`w-full h-[50px] rounded-[14px] flex items-center justify-center gap-2 font-display text-[15.5px] font-bold tracking-[-0.01em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FE2C55] focus-visible:ring-offset-2 ${
            canExchange
              ? 'bg-[#FE2C55] text-white shadow-[0_8px_20px_-8px_rgba(254,44,85,0.65)] hover:bg-[#e9224a] active:scale-[0.985]'
              : 'bg-[#ECEEF2] text-[#A2A6B3] cursor-not-allowed'
          }`}
        >
          {isSubmitting ? (
            <WhiteButtonSpinner />
          ) : (
            <>
              <span>
                {hasValidSelection
                  ? `Exchange · ${formatPriceSpaced(activePrice)}`
                  : 'Exchange'}
              </span>
              {hasValidSelection && <ArrowRight size={17} strokeWidth={2.4} />}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
