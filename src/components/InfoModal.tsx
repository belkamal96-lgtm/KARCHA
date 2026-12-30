import React, { useState } from 'react';
import { Download, RotateCcw, Trash2, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ShieldCheckIcon } from './Icons';

export type InfoTopic = 'help' | 'balance' | 'savings';

interface InfoModalProps {
  topic: InfoTopic;
  hasTransactions: boolean;
  onClose: () => void;
  onResetBalance: () => void;
  onClearTransactions: () => void;
}

const COPY: Record<InfoTopic, { title: string; body: string }> = {
  help: {
    title: 'About Exchange Coins',
    body: 'Enter any TikTok username to preview their real profile picture, choose a preset or custom coin amount, and exchange USD directly from your TikTok Balance.',
  },
  balance: {
    title: 'TikTok Balance (USD)',
    body: 'Every time you exchange USD and send coins to a user, the exact USD amount is animated and deducted from this balance.',
  },
  savings: {
    title: 'Exchange Rate',
    body: 'Custom amounts convert at approximately $0.0104 USD per TikTok Coin. Tap the Custom box to enter any amount directly on the main page.',
  },
};

export function InfoModal({
  topic,
  hasTransactions,
  onClose,
  onResetBalance,
  onClearTransactions,
}: InfoModalProps) {
  const { title, body } = COPY[topic];
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  return (
    <div
      className="absolute inset-0 z-40 bg-black/45 flex items-end justify-center animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full bg-white rounded-t-[16px] px-5 pt-4 pb-6 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {topic === 'balance' && (
              <ShieldCheckIcon size={18} color="#00A854" strokeWidth={2} />
            )}
            <h3 className="text-[16px] font-bold text-[#161823]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-[34px] h-[34px] rounded-full flex items-center justify-center hover:bg-black/5 transition-colors"
          >
            <X size={20} className="text-[#161823]" />
          </button>
        </div>

        <p className="text-[13.5px] leading-[20px] text-[#55575E] mb-4">{body}</p>

        {(topic === 'help' || topic === 'balance') && (
          <button
            type="button"
            onClick={() => {
              onResetBalance();
              onClose();
            }}
            className="w-full h-[44px] mb-2.5 rounded-[6px] bg-[#F8F8F8] hover:bg-[#EFEFF1] text-[#161823] text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw size={16} />
            <span>Reset Balance to $154,687,094</span>
          </button>
        )}

        {topic === 'help' && hasTransactions && (
          <button
            type="button"
            onClick={() => {
              onClearTransactions();
              onClose();
            }}
            className="w-full h-[44px] mb-2.5 rounded-[6px] bg-[#F8F8F8] hover:bg-[#EFEFF1] text-[#FE2C55] text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Trash2 size={16} />
            <span>Clear Transaction History</span>
          </button>
        )}

        {topic === 'help' && !isInstalled && (
          <div className="mb-2.5">
            {isInstallable ? (
              <button
                type="button"
                onClick={() => void install()}
                className="w-full h-[44px] rounded-[6px] bg-[#F8F8F8] hover:bg-[#EFEFF1] text-[#161823] text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Download size={16} />
                <span>Install App on Phone</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setShowGuide((v) => !v)}
                  className="w-full h-[44px] rounded-[6px] bg-[#F8F8F8] hover:bg-[#EFEFF1] text-[#161823] text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Download size={16} />
                  <span>{isIOS ? 'Add to Home Screen' : 'Install as Android App'}</span>
                </button>
                {showGuide && (
                  <p className="mt-2 rounded-[6px] bg-[#F8F8F8] px-3 py-2.5 text-[12.5px] leading-[18px] text-[#55575E]">
                    {isIOS
                      ? 'Tap the Share button in Safari, then choose Add to Home Screen.'
                      : 'In Chrome on Android, open the browser menu (⋮) and tap Add to Home screen or Install app.'}
                  </p>
                )}
              </>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full h-[44px] rounded-[6px] bg-[#FE2C55] hover:bg-[#ee264d] text-white text-[14.5px] font-semibold transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
