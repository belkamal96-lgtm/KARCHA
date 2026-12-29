import React from 'react';
import { X } from 'lucide-react';
import { ShieldCheckIcon, TikTokCoinIcon } from './Icons';

export type InfoTopic = 'help' | 'secure' | 'app' | 'savings' | 'exchange' | 'add_card' | 'edit_card';

interface InfoModalProps {
  topic: InfoTopic;
  onClose: () => void;
}

const COPY: Record<InfoTopic, { title: string; body: string }> = {
  help: {
    title: 'About Get Coins',
    body: 'This is an interactive visual replica of the coin recharge panel. No real charges are processed and no card details are collected.',
  },
  secure: {
    title: 'Secure payment',
    body: 'Payment processing shown here is a simulated animation with no real charges or verification steps.',
  },
  app: {
    title: 'Recharge on app',
    body: 'In-app purchases include platform store fees. Recharging on the web saves roughly 25% compared to mobile app store pricing.',
  },
  savings: {
    title: 'Save around 25%',
    body: 'Web coin packages use lower direct-payment pricing (around $0.0104 per coin) rather than app store rates.',
  },
  exchange: {
    title: 'Exchange rewards',
    body: 'Estimated content rewards: $0.38 can be exchanged for 37 Coins.',
  },
  add_card: {
    title: 'Add Credit Or Debit Card',
    body: 'Card entry is disabled in this visual demo so no real payment details are ever entered. Select the saved card or PayPal row to run the animation.',
  },
  edit_card: {
    title: 'Saved card **** 1005',
    body: 'This is a placeholder card ending in 1005 used purely for demonstrating the order summary flow.',
  },
};

export function InfoModal({ topic, onClose }: InfoModalProps) {
  const { title, body } = COPY[topic];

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
            {topic === 'secure' ? (
              <ShieldCheckIcon size={18} color="#00A854" strokeWidth={2} />
            ) : topic === 'exchange' ? (
              <TikTokCoinIcon size={18} />
            ) : null}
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
