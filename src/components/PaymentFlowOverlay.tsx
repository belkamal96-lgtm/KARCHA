import React from 'react';
import { X } from 'lucide-react';
import { BlueArcSpinner, TikTokDotsLoader } from './Icons';

export type PaymentStage = 'processing' | 'closing_dots';

interface PaymentFlowOverlayProps {
  stage: PaymentStage;
  onCancelClose: () => void;
}

/**
 * Simplified payment processing overlay without account security checks,
 * card-issuer splash, or SafeKey verification steps.
 */
export function PaymentFlowOverlay({
  stage,
  onCancelClose,
}: PaymentFlowOverlayProps) {
  if (stage === 'closing_dots') {
    return (
      <div className="relative flex flex-col items-center justify-center h-full bg-white animate-fade-in">
        <button
          type="button"
          onClick={onCancelClose}
          aria-label="Close"
          className="absolute left-2.5 top-2.5 w-[40px] h-[40px] flex items-center justify-center rounded-full hover:bg-black/5 transition-colors"
        >
          <X size={24} className="text-[#161823]" strokeWidth={2.2} />
        </button>
        <TikTokDotsLoader scale={1.15} />
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center h-full bg-white">
      <div className="flex flex-col items-center text-center px-6 -mt-8 animate-fade-in">
        <div className="mb-4">
          <BlueArcSpinner size={34} strokeWidth={2.5} />
        </div>
        <h2 className="text-[15.5px] font-bold text-[#161823] leading-[22px]">
          Processing your payment
        </h2>
        <p className="text-[13px] text-[#73747B] mt-1 leading-[18px]">
          This could take a few seconds
        </p>
      </div>
    </div>
  );
}
