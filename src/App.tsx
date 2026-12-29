import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CustomCoinsSheet } from './components/CustomCoinsSheet';
import { GetCoinsSheet } from './components/GetCoinsSheet';
import { TikTokDotsLoader } from './components/Icons';
import { InfoModal, InfoTopic } from './components/InfoModal';
import { OrderSummarySheet, PaymentMethodId } from './components/OrderSummarySheet';
import { PaymentFlowOverlay, PaymentStage } from './components/PaymentFlowOverlay';
import { TikTokProfile } from './components/ProfileAvatar';
import {
  CoinPackage,
  PRESET_PACKAGES,
  calculateCustomPrice,
} from './lib/coins';

type SheetScreen = 'main' | 'custom' | 'loading_summary' | 'summary' | 'payment_flow';

export default function App() {
  const [screen, setScreen] = useState<SheetScreen>('main');
  const [prevScreen, setPrevScreen] = useState<'main' | 'custom'>('main');

  // TikTok username lookup state
  const [usernameInput, setUsernameInput] = useState('');
  const [profile, setProfile] = useState<TikTokProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const lookupAbortRef = useRef<AbortController | null>(null);
  const lookupTimerRef = useRef<number | null>(null);

  // Coin selection state (defaults to 5,000 matching the opening video frame)
  const [selectedPackage, setSelectedPackage] = useState<CoinPackage | null>(
    PRESET_PACKAGES[6]
  );
  const [customRaw, setCustomRaw] = useState('');
  const [orderCoins, setOrderCoins] = useState<number>(5000);
  const [orderPrice, setOrderPrice] = useState<number>(51.75);

  // Payment & transitions
  const [isButtonSpinning, setIsButtonSpinning] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>(null);
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [paymentStage, setPaymentStage] = useState<PaymentStage>('processing');

  // Toast & modal
  const [paidToastKey, setPaidToastKey] = useState(0);
  const [infoTopic, setInfoTopic] = useState<InfoTopic | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      lookupAbortRef.current?.abort();
      if (lookupTimerRef.current) window.clearTimeout(lookupTimerRef.current);
    };
  }, [clearTimers]);

  const fetchProfile = useCallback(async (raw: string) => {
    const clean = raw.trim().replace(/^@+/, '');
    lookupAbortRef.current?.abort();

    if (!clean) {
      setProfile(null);
      setProfileError(null);
      setProfileLoading(false);
      return;
    }

    if (!/^[a-zA-Z0-9._]{1,32}$/.test(clean)) {
      setProfile(null);
      setProfileError('Use letters, numbers, dots, or underscores');
      setProfileLoading(false);
      return;
    }

    const controller = new AbortController();
    lookupAbortRef.current = controller;
    setProfileLoading(true);
    setProfileError(null);

    try {
      const response = await fetch(
        `/api/tiktok-profile?username=${encodeURIComponent(clean)}`,
        { signal: controller.signal }
      );
      const data = (await response.json()) as {
        ok?: boolean;
        profile?: TikTokProfile;
        error?: string;
      };

      if (controller.signal.aborted) return;

      if (response.ok && data.ok && data.profile) {
        setProfile(data.profile);
        setProfileError(null);
      } else {
        setProfile(null);
        setProfileError(data.error || 'Profile not found');
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setProfile(null);
      setProfileError('Could not load profile');
    } finally {
      if (!controller.signal.aborted) {
        setProfileLoading(false);
      }
    }
  }, []);

  const handleUsernameChange = (value: string) => {
    const sanitized = value.replace(/\s+/g, '');
    setUsernameInput(sanitized);
    setProfile(null);
    setProfileError(null);

    if (lookupTimerRef.current) window.clearTimeout(lookupTimerRef.current);

    if (!sanitized.replace(/^@+/, '')) {
      lookupAbortRef.current?.abort();
      setProfileLoading(false);
      return;
    }

    lookupTimerRef.current = window.setTimeout(() => {
      void fetchProfile(sanitized);
    }, 550);
  };

  const handleClearUsername = () => {
    if (lookupTimerRef.current) window.clearTimeout(lookupTimerRef.current);
    lookupAbortRef.current?.abort();
    setUsernameInput('');
    setProfile(null);
    setProfileError(null);
    setProfileLoading(false);
  };

  const handleLookupNow = () => {
    if (lookupTimerRef.current) window.clearTimeout(lookupTimerRef.current);
    void fetchProfile(usernameInput);
  };

  const beginOrderTransition = (coins: number, price: number, origin: 'main' | 'custom') => {
    clearTimers();
    setOrderCoins(coins);
    setOrderPrice(price);
    setPrevScreen(origin);
    setSelectedMethod(null);
    setShowProcessingModal(false);
    setIsButtonSpinning(true);

    // 1. Brief white spinner inside Recharge CTA
    schedule(() => {
      setIsButtonSpinning(false);
      setScreen('loading_summary');
    }, 580);

    // 2. Full white sheet with TikTok dual-dot loader
    schedule(() => {
      setScreen('summary');
    }, 1500);
  };

  const handleMainRecharge = () => {
    if (!selectedPackage || isButtonSpinning) return;
    beginOrderTransition(selectedPackage.coins, selectedPackage.price, 'main');
  };

  const handleCustomRecharge = () => {
    const coins = customRaw ? parseInt(customRaw, 10) : 0;
    if (coins < 30 || coins > 2500000 || isButtonSpinning) return;
    beginOrderTransition(coins, calculateCustomPrice(coins), 'custom');
  };

  const handlePayNow = () => {
    if (!selectedMethod || showProcessingModal) return;
    clearTimers();
    setShowProcessingModal(true);

    // Dark toast overlay with TikTok dots + button spinner
    schedule(() => {
      setShowProcessingModal(false);
      setPaymentStage('processing');
      setScreen('payment_flow');
    }, 1400);

    // Keep "Processing your payment" visible clearly before closing dots
    schedule(() => {
      setPaymentStage('closing_dots');
    }, 4200);

    // Return to Get Coins + "Paid" top pill toast
    schedule(() => {
      setScreen('main');
      setCustomRaw('');
      setSelectedMethod(null);
      setPaidToastKey((k) => k + 1);
    }, 5100);
  };

  const handleCancelProcessing = () => {
    clearTimers();
    setShowProcessingModal(false);
    setScreen('main');
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F4F5] flex items-center justify-center sm:p-4 overflow-hidden">
      {/* Standalone recharge panel: full-screen on mobile, crisp centered panel on desktop */}
      <main className="relative w-full h-[100dvh] sm:w-[402px] sm:h-[min(740px,94vh)] sm:rounded-[18px] overflow-hidden bg-white sm:shadow-[0_18px_50px_rgba(0,0,0,0.12)] sm:ring-1 sm:ring-black/[0.06] flex flex-col">
        {/* Top "Paid" pill toast */}
        {paidToastKey > 0 && (
          <div
            key={paidToastKey}
            className="pointer-events-none absolute top-[14px] left-1/2 z-50 bg-[#2C2D31]/95 text-white text-[14px] font-semibold px-7 py-2 rounded-full shadow-lg animate-toast-paid whitespace-nowrap"
          >
            Paid
          </div>
        )}

        <section
          aria-label="Coin recharge panel"
          className="relative flex-1 bg-white overflow-hidden flex flex-col"
        >
          {screen === 'main' && (
            <GetCoinsSheet
              usernameInput={usernameInput}
              onChangeUsername={handleUsernameChange}
              onClearUsername={handleClearUsername}
              onLookupNow={handleLookupNow}
              profile={profile}
              profileLoading={profileLoading}
              profileError={profileError}
              selectedPackage={selectedPackage}
              onSelectPackage={setSelectedPackage}
              onOpenCustom={() => {
                clearTimers();
                setScreen('custom');
              }}
              onRecharge={handleMainRecharge}
              onOpenInfo={(topic) => setInfoTopic(topic)}
              isSubmitting={isButtonSpinning}
            />
          )}

          {screen === 'custom' && (
            <CustomCoinsSheet
              rawValue={customRaw}
              onChangeRawValue={setCustomRaw}
              onBack={() => {
                clearTimers();
                setScreen('main');
              }}
              onOpenHelp={() => setInfoTopic('help')}
              onRecharge={handleCustomRecharge}
              isSubmitting={isButtonSpinning}
            />
          )}

          {screen === 'loading_summary' && (
            <div className="flex-1 flex items-center justify-center bg-white animate-fade-in">
              <TikTokDotsLoader scale={1.15} />
            </div>
          )}

          {screen === 'summary' && (
            <OrderSummarySheet
              coins={orderCoins}
              totalPrice={orderPrice}
              profile={profile}
              fallbackUsername={usernameInput}
              selectedMethod={selectedMethod}
              onSelectMethod={setSelectedMethod}
              onBack={() => {
                clearTimers();
                setShowProcessingModal(false);
                setScreen(prevScreen);
              }}
              onOpenHelp={() => setInfoTopic('help')}
              onOpenSecure={() => setInfoTopic('secure')}
              onOpenAddCard={() => setInfoTopic('add_card')}
              onEditCard={() => setInfoTopic('edit_card')}
              onPayNow={handlePayNow}
              showProcessingModal={showProcessingModal}
            />
          )}

          {screen === 'payment_flow' && (
            <PaymentFlowOverlay
              stage={paymentStage}
              onCancelClose={handleCancelProcessing}
            />
          )}

          {infoTopic && (
            <InfoModal
              topic={infoTopic}
              onClose={() => setInfoTopic(null)}
            />
          )}
        </section>
      </main>
    </div>
  );
}
