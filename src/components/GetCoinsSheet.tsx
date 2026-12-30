import React, { useRef, useState } from 'react';
import { Download, Info, X } from 'lucide-react';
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
  ShieldCheckIcon,
  TikTokCoinIcon,
  TikTokWatermark,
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
    window.setTimeout(() => setPressedTile(null), 160);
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
    <div className="flex flex-col h-full bg-white animate-view-left">
      {/* Header */}
      <header className="relative flex flex-col items-center justify-center px-4 pt-3.5 pb-2.5 border-b border-[#F1F1F2] shrink-0">
        {isInstallable && !isInstalled && (
          <button
            type="button"
            onClick={() => void install()}
            aria-label="Install app"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-[40px] h-[40px] flex items-center justify-center rounded-full text-[#161823] hover:bg-black/5 active:scale-95 transition-all"
          >
            <Download size={20} strokeWidth={2} />
          </button>
        )}
        <h1 className="text-[17px] font-bold text-[#161823] tracking-[-0.015em] leading-[22px]">
          Exchange Coins
        </h1>
        <p className="text-[12.5px] text-[#161823]/90 leading-[17px] mt-0.5">
          Send TikTok Coins from your USD balance
        </p>
        <button
          type="button"
          onClick={() => onOpenInfo('help')}
          aria-label="Help"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-[40px] h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all"
        >
          <HelpCircleIcon size={22} />
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {/* Total balance meter display matching reference image */}
        <UsdBalanceBar
          usdBalance={usdBalance}
          deduction={deduction}
          flash={balanceFlash}
          onClick={() => onOpenInfo('balance')}
        />

        {/* Full-Width Username Input + Real Profile Picture */}
        <div className="px-4 pt-3.5">
          <div className="w-full h-[46px] rounded-[6px] bg-[#F8F8F8] border border-transparent focus-within:bg-white focus-within:border-[#D0D1D6] pl-3.5 pr-2.5 flex items-center gap-2 transition-colors">
            <span className="text-[14px] font-semibold text-[#8E9099] select-none shrink-0">
              @
            </span>
            <input
              type="text"
              value={usernameInput}
              onChange={(e) => onChangeUsername(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onLookupNow();
                }
              }}
              placeholder="Enter username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={33}
              aria-label="Enter TikTok username"
              className="flex-1 min-w-0 bg-transparent text-[14px] font-medium text-[#161823] placeholder:text-[#9A9CA3] focus:outline-none"
            />
            {usernameInput && (
              <button
                type="button"
                onClick={onClearUsername}
                aria-label="Clear username"
                className="w-[20px] h-[20px] rounded-full bg-[#DCDDE2] hover:bg-[#C9CBD1] text-[#55575E] flex items-center justify-center shrink-0 transition-colors"
              >
                <X size={12} strokeWidth={2.4} />
              </button>
            )}
            <ProfileAvatar
              profile={profile}
              fallbackName={usernameInput}
              size={30}
              loading={profileLoading}
            />
          </div>

          {/* Quiet status line when a profile resolves, loads, or fails */}
          {(profileLoading || profile?.nickname || profileError) && (
            <div className="mt-1.5 px-0.5 flex items-center justify-between text-[11.5px] leading-tight min-h-[15px]">
              {profileLoading ? (
                <span className="text-[#8E9099]">Looking up profile...</span>
              ) : profile ? (
                <span className="text-[#55575E] truncate">
                  {profile.nickname}
                  {profile.username &&
                  profile.nickname.toLowerCase() !== profile.username.toLowerCase()
                    ? ` · @${profile.username}`
                    : ''}
                </span>
              ) : (
                <span className="text-[#FE2C55]">{profileError}</span>
              )}
            </div>
          )}
        </div>

        {/* Exchange Section */}
        <div className="px-4 pt-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14.5px] font-bold text-[#161823]">Exchange</h2>
            <span className="text-[12px] text-[#73747B] whitespace-nowrap">
              Deducts from USD balance
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-1 text-[12.5px] leading-[17px]">
            <span className="text-[#FE2C55] font-medium">
              Exchange USD directly into TikTok Coins to send
            </span>
            <button
              type="button"
              onClick={() => onOpenInfo('savings')}
              aria-label="Exchange rate information"
              className="shrink-0 w-[18px] h-[18px] flex items-center justify-center text-[#A0A1A7] hover:text-[#73747B]"
            >
              <Info size={13} strokeWidth={2} />
            </button>
          </div>

          {/* 3-Column Coin Packages Grid with Inline Custom Input */}
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {PRESET_PACKAGES.map((pkg) => {
              const isSelected = !isCustomActive && selectedPackage?.coins === pkg.coins;
              const isPressed = pressedTile === String(pkg.coins);
              return (
                <button
                  key={pkg.coins}
                  type="button"
                  onClick={() => handleTilePress(String(pkg.coins), () => onSelectPackage(pkg))}
                  className={`relative h-[68px] rounded-[6px] flex flex-col items-center justify-center gap-1 transition-all duration-150 ${
                    isSelected
                      ? 'bg-[#FFF5F7] ring-[1.5px] ring-[#FE2C55]'
                      : 'bg-[#F8F8F8] ring-1 ring-transparent hover:bg-[#F2F2F4]'
                  } ${isPressed ? 'scale-[0.96]' : ''}`}
                >
                  <div className="flex items-center gap-1">
                    <TikTokCoinIcon size={15} />
                    <span className="text-[16.5px] font-bold text-[#161823] leading-none tabular-nums">
                      {formatCoins(pkg.coins)}
                    </span>
                  </div>
                  <span className="text-[12px] text-[#73747B] leading-none tabular-nums">
                    $ {pkg.label}
                  </span>
                </button>
              );
            })}

            {/* Inline Custom Tile — type any coin amount right on this page */}
            {isCustomActive ? (
              <div
                onClick={() => customInputRef.current?.focus()}
                className={`h-[68px] rounded-[6px] px-2 flex flex-col items-center justify-center gap-1 bg-[#FFF5F7] ring-[1.5px] cursor-text transition-all ${
                  isOverBalance ? 'ring-[#FE2C55]' : 'ring-[#FE2C55]'
                }`}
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
                    className="w-full min-w-0 bg-transparent text-center text-[15px] font-bold text-[#161823] placeholder:text-[#9A9CA3] placeholder:font-medium tabular-nums leading-none focus:outline-none"
                  />
                </div>
                <span className="text-[11.5px] text-[#73747B] leading-none tabular-nums truncate max-w-full">
                  {customCoins > 0 ? formatPriceSpaced(customPrice) : 'Type number'}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCustomTileClick}
                className="h-[68px] rounded-[6px] bg-[#F8F8F8] hover:bg-[#F2F2F4] active:scale-[0.96] flex items-center justify-center transition-all duration-150"
              >
                <span className="text-[15.5px] font-bold text-[#161823]">Custom</span>
              </button>
            )}
          </div>
        </div>

        {/* Hairline separator */}
        <div className="mx-4 mt-5 border-t border-[#F1F1F2]" />

        {/* Transactions History Section */}
        <div className="px-4 pt-3.5 pb-2">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[14.5px] font-bold text-[#161823]">Transactions</h2>
            {transactions.length > 0 && (
              <span className="text-[12px] text-[#73747B] tabular-nums">
                {transactions.length} total
              </span>
            )}
          </div>

          {transactions.length === 0 ? (
            <div className="py-5 text-center rounded-[6px] bg-[#F8F8F8]">
              <p className="text-[13px] text-[#73747B]">No transactions yet</p>
            </div>
          ) : (
            <div className="divide-y divide-[#F1F1F2]">
              {transactions.map((tx) => {
                const displayName = tx.nickname || tx.username || 'Recipient';
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onSelectTransaction(tx)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAFB] active:bg-[#F3F3F5] rounded-[4px] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProfileAvatar
                        profile={{
                          username: tx.username,
                          nickname: tx.nickname,
                          avatarUrl: tx.avatarUrl,
                        }}
                        fallbackName={displayName}
                        size={34}
                      />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[#161823] truncate leading-[18px]">
                          {displayName}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 text-[11.5px] text-[#73747B] whitespace-nowrap leading-[15px]">
                          <TikTokCoinIcon size={11} className="shrink-0" />
                          <span className="tabular-nums">{formatCoins(tx.coins)} Coins</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatTxTime(tx.timestamp)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[13.5px] font-bold text-[#FE2C55] tabular-nums leading-[18px]">
                        -{formatPriceTight(tx.usdAmount)}
                      </div>
                      <div className="text-[11px] text-[#00A854] font-medium leading-[15px]">
                        Sent
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Subtle TikTok watermark */}
        <div className="mt-1">
          <TikTokWatermark />
        </div>
      </div>

      {/* Bottom Sticky Exchange Bar */}
      <div className="shrink-0 bg-white border-t border-[#F1F1F2] px-4 pt-3 pb-4">
        {isOverBalance && (
          <p className="text-[12px] text-[#FE2C55] font-medium text-center mb-2">
            Insufficient TikTok USD balance
          </p>
        )}
        <button
          type="button"
          onClick={onExchange}
          disabled={!canExchange}
          className={`w-full h-[46px] rounded-[6px] flex items-center justify-center gap-1.5 text-[15.5px] font-semibold transition-all duration-150 ${
            canExchange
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
                color={canExchange ? '#FFFFFF' : '#B0B1B5'}
                strokeWidth={2}
              />
              <span>
                {isCustomActive && customCoins > 0
                  ? `Exchange · ${formatPriceSpaced(customPrice)}`
                  : 'Exchange'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
