import React, { useState } from 'react';
import { ChevronRight, Info, X } from 'lucide-react';
import { CoinPackage, PRESET_PACKAGES, formatCoins } from '../lib/coins';
import {
  HelpCircleIcon,
  ShieldCheckIcon,
  TikTokCoinIcon,
  TikTokWatermark,
  WhiteButtonSpinner,
} from './Icons';
import { ProfileAvatar, TikTokProfile } from './ProfileAvatar';

interface GetCoinsSheetProps {
  usernameInput: string;
  onChangeUsername: (value: string) => void;
  onClearUsername: () => void;
  onLookupNow: () => void;
  profile: TikTokProfile | null;
  profileLoading: boolean;
  profileError: string | null;
  selectedPackage: CoinPackage | null;
  onSelectPackage: (pkg: CoinPackage) => void;
  onOpenCustom: () => void;
  onRecharge: () => void;
  onOpenInfo: (topic: 'help' | 'secure' | 'app' | 'savings' | 'exchange') => void;
  isSubmitting: boolean;
}

export function GetCoinsSheet({
  usernameInput,
  onChangeUsername,
  onClearUsername,
  onLookupNow,
  profile,
  profileLoading,
  profileError,
  selectedPackage,
  onSelectPackage,
  onOpenCustom,
  onRecharge,
  onOpenInfo,
  isSubmitting,
}: GetCoinsSheetProps) {
  const [pressedTile, setPressedTile] = useState<string | null>(null);

  const handleTilePress = (id: string, cb: () => void) => {
    setPressedTile(id);
    window.setTimeout(() => setPressedTile(null), 160);
    cb();
  };

  return (
    <div className="flex flex-col h-full bg-white animate-view-left">
      {/* Header */}
      <header className="relative flex flex-col items-center justify-center px-4 pt-3.5 pb-2.5 border-b border-[#F1F1F2] shrink-0">
        <h1 className="text-[17px] font-bold text-[#161823] tracking-[-0.015em] leading-[22px]">
          Get Coins
        </h1>
        <p className="text-[12.5px] text-[#161823]/90 leading-[17px] mt-0.5">
          You are visiting: tiktok.com/coin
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
        {/* Green Secure payment banner */}
        <button
          type="button"
          onClick={() => onOpenInfo('secure')}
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

        {/* Full-Width Username Input + Real Profile Picture */}
        <div className="px-4 pt-3">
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

        {/* Recharge Section */}
        <div className="px-4 pt-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14.5px] font-bold text-[#161823]">Recharge</h2>
            <button
              type="button"
              onClick={() => onOpenInfo('app')}
              className="flex items-center gap-0.5 text-[12.5px] text-[#73747B] hover:text-[#161823] py-1 transition-colors whitespace-nowrap"
            >
              <span>Recharge on app</span>
              <ChevronRight size={14} className="text-[#8E9099]" />
            </button>
          </div>

          <div className="mt-1.5 flex items-center gap-1 text-[12.5px] leading-[17px]">
            <span className="text-[#FE2C55] font-medium">
              Save around 25% compared to recharging on the app
            </span>
            <button
              type="button"
              onClick={() => onOpenInfo('savings')}
              aria-label="Savings information"
              className="shrink-0 w-[18px] h-[18px] flex items-center justify-center text-[#A0A1A7] hover:text-[#73747B]"
            >
              <Info size={13} strokeWidth={2} />
            </button>
          </div>

          {/* 3-Column Coin Packages Grid */}
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {PRESET_PACKAGES.map((pkg) => {
              const isSelected = selectedPackage?.coins === pkg.coins;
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

            {/* Custom tile */}
            <button
              type="button"
              onClick={() => handleTilePress('custom', onOpenCustom)}
              className={`h-[68px] rounded-[6px] bg-[#F8F8F8] hover:bg-[#F2F2F4] flex items-center justify-center transition-all duration-150 ${
                pressedTile === 'custom' ? 'scale-[0.96] bg-[#EAEAEF]' : ''
              }`}
            >
              <span className="text-[15.5px] font-bold text-[#161823]">Custom</span>
            </button>
          </div>
        </div>

        {/* Hairline separator */}
        <div className="mx-4 mt-5 border-t border-[#F1F1F2]" />

        {/* Exchange Row */}
        <button
          type="button"
          onClick={() => onOpenInfo('exchange')}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#FAFAFB] active:bg-[#F4F4F6] transition-colors"
        >
          <div className="min-w-0">
            <div className="text-[14.5px] font-bold text-[#161823] leading-[20px]">Exchange</div>
            <div className="mt-0.5 flex items-center gap-1 text-[12.5px] text-[#73747B] whitespace-nowrap">
              <span>From estimated content rewards: $0.38 (</span>
              <TikTokCoinIcon size={12.5} className="shrink-0" />
              <span>37)</span>
            </div>
          </div>
          <ChevronRight size={17} className="text-[#8E9099] shrink-0" />
        </button>

        {/* Subtle TikTok watermark matching video */}
        <div className="mt-3">
          <TikTokWatermark />
        </div>
      </div>

      {/* Bottom Sticky Recharge Bar */}
      <div className="shrink-0 bg-white border-t border-[#F1F1F2] px-4 pt-3 pb-4">
        <button
          type="button"
          onClick={onRecharge}
          disabled={!selectedPackage || isSubmitting}
          className={`w-full h-[46px] rounded-[6px] flex items-center justify-center gap-1.5 text-[15.5px] font-semibold transition-all duration-150 ${
            selectedPackage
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
                color={selectedPackage ? '#FFFFFF' : '#B0B1B5'}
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
