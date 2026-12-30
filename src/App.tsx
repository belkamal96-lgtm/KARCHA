import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GetCoinsSheet } from './components/GetCoinsSheet';
import { TikTokDotsLoader } from './components/Icons';
import { InfoModal, InfoTopic } from './components/InfoModal';
import { OrderSummarySheet } from './components/OrderSummarySheet';
import { PaymentFlowOverlay, PaymentStage } from './components/PaymentFlowOverlay';
import { TikTokProfile } from './components/ProfileAvatar';
import { TransactionDetailsSheet } from './components/TransactionDetailsSheet';
import { BalanceDeductionEvent } from './components/UsdBalanceBar';
import {
  CoinPackage,
  INITIAL_USD_BALANCE,
  PRESET_PACKAGES,
  TransactionRecord,
  calculateCustomPrice,
} from './lib/coins';

type SheetScreen =
  | 'main'
  | 'loading_summary'
  | 'summary'
  | 'payment_flow'
  | 'details';

const STORAGE_KEY_USD = 'tt_usd_balance_v1';
const STORAGE_KEY_TX = 'tt_usd_transactions_v1';

function loadInitialUsdBalance(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_USD);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) {
        return Math.round(parsed * 100) / 100;
      }
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_USD_BALANCE;
}

function loadInitialTransactions(): TransactionRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_TX);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export default function App() {
  const [usdBalance, setUsdBalance] = useState<number>(loadInitialUsdBalance);
  const [transactions, setTransactions] = useState<TransactionRecord[]>(
    loadInitialTransactions
  );
  const [balanceFlash, setBalanceFlash] = useState(false);

  const [screen, setScreen] = useState<SheetScreen>('main');

  // TikTok username lookup state
  const [usernameInput, setUsernameInput] = useState('');
  const [profile, setProfile] = useState<TikTokProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const lookupAbortRef = useRef<AbortController | null>(null);
  const lookupTimerRef = useRef<number | null>(null);

  // Coin selection state (preset or inline custom on the same page)
  const [selectedPackage, setSelectedPackage] = useState<CoinPackage | null>(
    PRESET_PACKAGES[6]
  );
  const [isCustomActive, setIsCustomActive] = useState(false);
  const [customRaw, setCustomRaw] = useState('');
  const [orderCoins, setOrderCoins] = useState<number>(5000);
  const [orderPrice, setOrderPrice] = useState<number>(51.75);

  // Live inline deduction event for the Total balance meter on page 1
  const [deductionEvent, setDeductionEvent] =
    useState<BalanceDeductionEvent | null>(null);
  const [activeTransaction, setActiveTransaction] =
    useState<TransactionRecord | null>(null);
  const pendingDeductionRef = useRef<{
    from: number;
    to: number;
    amount: number;
  } | null>(null);

  // Processing & transitions
  const [isButtonSpinning, setIsButtonSpinning] = useState(false);
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [paymentStage, setPaymentStage] = useState<PaymentStage>('processing');

  // Toast & modal
  const [sentToastKey, setSentToastKey] = useState(0);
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

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_USD, String(usdBalance));
    } catch {
      // ignore storage errors
    }
  }, [usdBalance]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_TX, JSON.stringify(transactions));
    } catch {
      // ignore storage errors
    }
  }, [transactions]);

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

  const beginOrderTransition = (coins: number, price: number) => {
    if (coins < 1 || price > usdBalance) return;
    clearTimers();
    setOrderCoins(coins);
    setOrderPrice(price);
    setShowProcessingModal(false);
    setIsButtonSpinning(true);

    // 1. Brief white spinner inside Exchange CTA
    schedule(() => {
      setIsButtonSpinning(false);
      setScreen('loading_summary');
    }, 520);

    // 2. Full white sheet with TikTok dual-dot loader
    schedule(() => {
      setScreen('summary');
    }, 1350);
  };

  const handleMainExchange = () => {
    if (isButtonSpinning) return;
    if (isCustomActive) {
      const coins = customRaw ? parseInt(customRaw, 10) : 0;
      if (coins < 1) return;
      beginOrderTransition(coins, calculateCustomPrice(coins));
      return;
    }
    if (!selectedPackage) return;
    beginOrderTransition(selectedPackage.coins, selectedPackage.price);
  };

  const handleConfirmExchange = () => {
    if (showProcessingModal || orderPrice > usdBalance) return;
    clearTimers();

    const prevBal = usdBalance;
    const nextBal = Math.max(0, Math.round((prevBal - orderPrice) * 100) / 100);
    setShowProcessingModal(true);

    // 1. Dark toast overlay with TikTok dots + button spinner
    schedule(() => {
      setShowProcessingModal(false);
      setPaymentStage('processing');
      setScreen('payment_flow');
    }, 1200);

    // 2. Closing dots briefly after Processing your payment
    schedule(() => {
      setPaymentStage('closing_dots');
    }, 3100);

    // 3. Open the Exchange "Transaction details" statement page with the recipient's photo!
    schedule(() => {
      const now = Date.now();
      const randTail = String(Math.floor(100000 + Math.random() * 900000));
      const cleanHandle = usernameInput.trim().replace(/^@+/, '');
      const tx: TransactionRecord = {
        id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
        transactionNumber: `100000${String(now).slice(-6)}${randTail}`,
        username: profile?.username || cleanHandle || 'recipient',
        nickname: profile?.nickname || profile?.username || cleanHandle || 'Recipient',
        avatarUrl: profile?.avatarUrl ?? null,
        coins: orderCoins,
        usdAmount: orderPrice,
        balanceBefore: prevBal,
        balanceAfter: nextBal,
        timestamp: now,
        arrivalTimestamp: now + 3000,
      };
      setUsdBalance(nextBal);
      setTransactions((prev) => [tx, ...prev]);
      setActiveTransaction(tx);
      pendingDeductionRef.current = {
        from: prevBal,
        to: nextBal,
        amount: orderPrice,
      };
      setCustomRaw('');
      setScreen('details');
    }, 3800);
  };

  const handleStatementDone = () => {
    clearTimers();
    const pending = pendingDeductionRef.current;
    pendingDeductionRef.current = null;
    setScreen('main');

    if (pending) {
      handleClearUsername();
      setDeductionEvent({
        key: Date.now(),
        from: pending.from,
        to: pending.to,
        amount: pending.amount,
      });
      setSentToastKey((k) => k + 1);
      schedule(() => setDeductionEvent(null), 2500);
    }
  };

  const handleOpenHistoryTx = (tx: TransactionRecord) => {
    pendingDeductionRef.current = null;
    setActiveTransaction(tx);
    setScreen('details');
  };

  const handleCancelProcessing = () => {
    clearTimers();
    setShowProcessingModal(false);
    setScreen('main');
  };

  const handleResetBalance = () => {
    setDeductionEvent(null);
    setUsdBalance(INITIAL_USD_BALANCE);
    setBalanceFlash(true);
    schedule(() => setBalanceFlash(false), 1200);
  };

  const handleClearTransactions = () => {
    setTransactions([]);
  };

  return (
    <div className="min-h-screen w-full studio-backdrop flex items-center justify-center sm:p-6 overflow-hidden">
      {/* Standalone exchange panel: full-screen on mobile, elevated studio shell on desktop */}
      <main className="relative w-full h-[100dvh] sm:w-[412px] sm:h-[min(780px,92vh)] sm:rounded-[26px] overflow-hidden bg-[#F7F8FA] sm:shadow-[0_24px_64px_-16px_rgba(19,21,28,0.18),0_4px_16px_-4px_rgba(19,21,28,0.06)] sm:ring-1 sm:ring-black/[0.06] flex flex-col">
        {/* Top "Sent" pill toast */}
        {sentToastKey > 0 && (
          <div
            key={sentToastKey}
            className="pointer-events-none absolute top-[14px] left-1/2 z-50 bg-[#1C1E26]/95 backdrop-blur-md text-white text-[13.5px] font-semibold px-6 py-2 rounded-full shadow-lg border border-white/10 animate-toast-paid whitespace-nowrap"
          >
            Sent
          </div>
        )}

        <section
          aria-label="Coin exchange panel"
          className="relative flex-1 bg-[#F7F8FA] overflow-hidden flex flex-col"
        >
          {screen === 'main' && (
            <GetCoinsSheet
              usdBalance={usdBalance}
              deduction={deductionEvent}
              balanceFlash={balanceFlash}
              transactions={transactions}
              usernameInput={usernameInput}
              onChangeUsername={handleUsernameChange}
              onClearUsername={handleClearUsername}
              onLookupNow={handleLookupNow}
              profile={profile}
              profileLoading={profileLoading}
              profileError={profileError}
              selectedPackage={selectedPackage}
              isCustomActive={isCustomActive}
              customRaw={customRaw}
              onSelectPackage={(pkg) => {
                setIsCustomActive(false);
                setSelectedPackage(pkg);
              }}
              onActivateCustom={() => setIsCustomActive(true)}
              onChangeCustomRaw={setCustomRaw}
              onExchange={handleMainExchange}
              onSelectTransaction={handleOpenHistoryTx}
              onOpenInfo={(topic) => setInfoTopic(topic)}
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
              usdBalance={usdBalance}
              profile={profile}
              fallbackUsername={usernameInput}
              onBack={() => {
                clearTimers();
                setShowProcessingModal(false);
                setScreen('main');
              }}
              onOpenHelp={() => setInfoTopic('help')}
              onConfirmExchange={handleConfirmExchange}
              showProcessingModal={showProcessingModal}
            />
          )}

          {screen === 'payment_flow' && (
            <PaymentFlowOverlay
              stage={paymentStage}
              onCancelClose={handleCancelProcessing}
            />
          )}

          {screen === 'details' && activeTransaction && (
            <TransactionDetailsSheet
              transaction={activeTransaction}
              onDone={handleStatementDone}
            />
          )}

          {infoTopic && (
            <InfoModal
              topic={infoTopic}
              hasTransactions={transactions.length > 0}
              onClose={() => setInfoTopic(null)}
              onResetBalance={handleResetBalance}
              onClearTransactions={handleClearTransactions}
            />
          )}
        </section>
      </main>
    </div>
  );
}
