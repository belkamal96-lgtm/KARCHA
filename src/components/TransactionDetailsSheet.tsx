import React, { useState } from 'react';
import { Check, ChevronLeft, Copy, Info } from 'lucide-react';
import { TransactionRecord, formatCoins } from '../lib/coins';
import { TikTokCoinIcon } from './Icons';
import { ProfileAvatar } from './ProfileAvatar';

interface TransactionDetailsSheetProps {
  transaction: TransactionRecord;
  onDone: () => void;
}

function formatFullTimestamp(ts: number): string {
  const d = new Date(ts);
  const datePart = `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  const timePart = d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });
  return `${datePart} ${timePart}`;
}

/**
 * Refined Exchange statement displaying Coins only (no dollar amounts)
 * alongside the recipient's real profile picture.
 */
export function TransactionDetailsSheet({
  transaction,
  onDone,
}: TransactionDetailsSheetProps) {
  const [copied, setCopied] = useState(false);

  const displayName = transaction.nickname || transaction.username || 'Recipient';
  const txNumber =
    transaction.transactionNumber ||
    `100000${String(transaction.timestamp).slice(-12)}`;
  const arrivalTs = transaction.arrivalTimestamp || transaction.timestamp + 2000;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(txNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F7F8FA] animate-view-right">
      {/* Header */}
      <header className="relative flex items-center justify-center h-[52px] px-2 bg-white/95 backdrop-blur-md border-b border-[#ECEEF2] shrink-0">
        <button
          type="button"
          onClick={onDone}
          aria-label="Back to Exchange Coins"
          className="absolute left-2 w-[44px] h-[44px] flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all"
        >
          <ChevronLeft size={24} className="text-[#161823]" strokeWidth={2.2} />
        </button>
        <h1 className="font-display text-[16.5px] font-bold text-[#161823] tracking-[-0.015em]">
          Transaction details
        </h1>
      </header>

      {/* Scrollable Statement Cards */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-4 space-y-3.5">
        {/* Card 1: Recipient Photo + Title + Hero Coins Amount (no dollars) */}
        <div className="relative overflow-hidden bg-white rounded-[20px] border border-[#E8EAF0] px-5 pt-6 pb-7 flex flex-col items-center text-center shadow-[0_1px_3px_rgba(16,24,40,0.03)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-[220px] h-[140px] rounded-full bg-[radial-gradient(circle,rgba(255,193,7,0.14)_0%,rgba(255,193,7,0)_70%)]"
          />

          <div className="relative mb-3 rounded-full p-0.5 ring-2 ring-[#F1F2F6] bg-white">
            <ProfileAvatar
              profile={{
                username: transaction.username,
                nickname: transaction.nickname,
                avatarUrl: transaction.avatarUrl,
              }}
              fallbackName={displayName}
              size={60}
            />
          </div>

          <p className="relative text-[14px] text-[#555A66] leading-[20px]">
            Coins exchanged to{' '}
            <span className="font-semibold text-[#161823]">{displayName}</span>
          </p>

          <div className="relative mt-2.5 flex items-center justify-center gap-2 text-[#161823] tabular-nums">
            <TikTokCoinIcon size={28} className="shrink-0" />
            <span className="font-display text-[36px] font-extrabold leading-none tracking-[-0.03em]">
              {formatCoins(transaction.coins)}
            </span>
          </div>
          <span className="relative mt-1.5 text-[12.5px] font-medium text-[#6E7280]">
            TikTok Coins
          </span>
        </div>

        {/* Card 2: Transaction Breakdown (no dollars) */}
        <div className="bg-white rounded-[20px] border border-[#E8EAF0] px-4 py-1 shadow-[0_1px_3px_rgba(16,24,40,0.03)] divide-y divide-[#F2F3F7] text-[14px]">
          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-[#6E7280] shrink-0">Status</span>
            <div className="flex items-center gap-1.5 text-[#161823] font-semibold">
              <span className="w-[18px] h-[18px] rounded-full bg-[#18C98F] flex items-center justify-center shrink-0">
                <Check size={11.5} color="#FFFFFF" strokeWidth={3.2} />
              </span>
              <span>Exchange complete</span>
            </div>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-[#6E7280] shrink-0">Recipient</span>
            <div className="flex items-center gap-2 min-w-0 max-w-[65%]">
              <ProfileAvatar
                profile={{
                  username: transaction.username,
                  nickname: transaction.nickname,
                  avatarUrl: transaction.avatarUrl,
                }}
                fallbackName={displayName}
                size={22}
              />
              <span className="text-[#161823] font-semibold truncate">
                {displayName}
              </span>
            </div>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-[#6E7280] shrink-0">Source</span>
            <span className="text-[#161823] font-medium text-right">
              TikTok Balance
            </span>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="flex items-center gap-1 text-[#6E7280]">
              <span>Coins exchanged</span>
              <Info size={13.5} className="text-[#9DA2AF]" strokeWidth={1.8} />
            </span>
            <div className="flex items-center gap-1.5 text-[#161823] font-semibold tabular-nums">
              <TikTokCoinIcon size={15} className="shrink-0" />
              <span>{formatCoins(transaction.coins)} Coins</span>
            </div>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-[#6E7280] shrink-0">Exchange time</span>
            <span className="text-[#161823] font-medium tabular-nums text-right">
              {formatFullTimestamp(transaction.timestamp)}
            </span>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-[#6E7280] shrink-0">Arrival time</span>
            <span className="text-[#161823] font-medium tabular-nums text-right">
              {formatFullTimestamp(arrivalTs)}
            </span>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-[#6E7280] shrink-0">Transaction</span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="flex items-center gap-1.5 text-[#161823] font-medium tabular-nums hover:opacity-75 transition-opacity min-w-0"
              aria-label="Copy transaction ID"
            >
              <span className="truncate">{copied ? 'Copied' : txNumber}</span>
              {copied ? (
                <Check size={14} className="text-[#009F51] shrink-0" strokeWidth={2.5} />
              ) : (
                <Copy size={14} className="text-[#8E93A1] shrink-0" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Done Button */}
      <div className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#ECEEF2] px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={onDone}
          className="w-full h-[50px] rounded-[14px] bg-[#FE2C55] hover:bg-[#e9224a] active:scale-[0.985] text-white font-display text-[15.5px] font-bold shadow-[0_8px_20px_-8px_rgba(254,44,85,0.65)] transition-all duration-150"
        >
          Done
        </button>
      </div>
    </div>
  );
}
