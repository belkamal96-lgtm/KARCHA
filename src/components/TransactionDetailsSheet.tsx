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
 * Clean Exchange statement matching the attached TikTok "Transaction details" layout:
 * - Soft grey canvas (#F6F6F7) with two crisp white rounded cards
 * - Displays Coins only (no dollar amounts) alongside the recipient's real profile picture
 * - "Done" button returns to page 1 (where the balance meter rolls down if newly completed)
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
    <div className="flex flex-col h-full bg-[#F6F6F7] animate-view-right">
      {/* Header */}
      <header className="relative flex items-center justify-center h-[54px] px-2 bg-white shrink-0">
        <button
          type="button"
          onClick={onDone}
          aria-label="Back to Exchange Coins"
          className="absolute left-2 w-[40px] h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all"
        >
          <ChevronLeft size={26} className="text-[#161823]" strokeWidth={2.2} />
        </button>
        <h1 className="text-[18px] font-bold text-[#161823] tracking-[-0.015em]">
          Transaction details
        </h1>
      </header>

      {/* Scrollable Statement Cards */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-3.5 pt-3.5 pb-4 space-y-3">
        {/* Card 1: Recipient Photo + Exchange Title + Hero Coins Amount (no dollars) */}
        <div className="bg-white rounded-[12px] px-5 pt-6 pb-7 flex flex-col items-center text-center shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="mb-3">
            <ProfileAvatar
              profile={{
                username: transaction.username,
                nickname: transaction.nickname,
                avatarUrl: transaction.avatarUrl,
              }}
              fallbackName={displayName}
              size={58}
            />
          </div>

          <p className="text-[14.5px] text-[#161823] font-normal leading-[20px]">
            Coins exchanged to{' '}
            <span className="font-semibold">{displayName}</span>
          </p>

          <div className="mt-2.5 flex items-center justify-center gap-2 text-[#161823] tabular-nums">
            <TikTokCoinIcon size={28} className="shrink-0" />
            <span className="text-[34px] font-extrabold leading-none tracking-[-0.025em]">
              {formatCoins(transaction.coins)}
            </span>
          </div>
          <span className="mt-1 text-[13px] font-medium text-[#73747B]">
            TikTok Coins
          </span>
        </div>

        {/* Card 2: Exact Two-Column Transaction Breakdown (no dollars) */}
        <div className="bg-white rounded-[12px] px-4 py-4 space-y-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] text-[14.5px]">
          {/* Status */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#73747B] shrink-0">Status</span>
            <div className="flex items-center gap-1.5 text-[#161823] font-medium">
              <span className="w-[18px] h-[18px] rounded-full bg-[#18C98F] flex items-center justify-center shrink-0">
                <Check size={11.5} color="#FFFFFF" strokeWidth={3.2} />
              </span>
              <span>Exchange complete</span>
            </div>
          </div>

          {/* Recipient */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#73747B] shrink-0">Recipient</span>
            <div className="flex items-center gap-1.5 min-w-0 max-w-[65%]">
              <ProfileAvatar
                profile={{
                  username: transaction.username,
                  nickname: transaction.nickname,
                  avatarUrl: transaction.avatarUrl,
                }}
                fallbackName={displayName}
                size={20}
              />
              <span className="text-[#161823] font-medium truncate">
                {displayName}
              </span>
            </div>
          </div>

          {/* Exchange source */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#73747B] shrink-0">Source</span>
            <span className="text-[#161823] font-medium text-right">
              TikTok Balance
            </span>
          </div>

          {/* Coins exchanged */}
          <div className="flex items-start justify-between gap-3">
            <span className="flex items-center gap-1 text-[#73747B] leading-[20px]">
              <span>
                Coins
                <br />
                exchanged
              </span>
              <Info size={13.5} className="text-[#A0A1A7] mt-0.5" strokeWidth={1.8} />
            </span>
            <div className="flex items-center gap-1.5 text-[#161823] font-semibold tabular-nums pt-0.5">
              <TikTokCoinIcon size={15} className="shrink-0" />
              <span>{formatCoins(transaction.coins)} Coins</span>
            </div>
          </div>

          {/* Exchange time */}
          <div className="flex items-start justify-between gap-3">
            <span className="text-[#73747B] leading-[20px]">
              Exchange
              <br />
              time
            </span>
            <span className="text-[#161823] font-medium tabular-nums text-right leading-[20px]">
              {formatFullTimestamp(transaction.timestamp)}
            </span>
          </div>

          {/* Arrival time */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#73747B] shrink-0">Arrival time</span>
            <span className="text-[#161823] font-medium tabular-nums text-right">
              {formatFullTimestamp(arrivalTs)}
            </span>
          </div>

          {/* Transaction ID */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#73747B] shrink-0">Transaction</span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="flex items-center gap-1.5 text-[#161823] font-medium tabular-nums hover:opacity-75 transition-opacity min-w-0"
              aria-label="Copy transaction ID"
            >
              <span className="truncate">{txNumber}</span>
              {copied ? (
                <Check size={14} className="text-[#00A854] shrink-0" strokeWidth={2.5} />
              ) : (
                <Copy size={14} className="text-[#8E9099] shrink-0" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Done Button */}
      <div className="shrink-0 bg-white border-t border-[#ECECEE] px-4 pt-3 pb-4">
        <button
          type="button"
          onClick={onDone}
          className="w-full h-[46px] rounded-[6px] bg-[#FE2C55] hover:bg-[#ee264d] active:scale-[0.985] text-white text-[15.5px] font-semibold transition-all duration-150"
        >
          Done
        </button>
      </div>
    </div>
  );
}
