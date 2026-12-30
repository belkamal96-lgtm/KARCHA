import React, { useEffect, useState } from 'react';

export interface BalanceDeductionEvent {
  key: number;
  from: number;
  to: number;
  amount: number;
}

interface UsdBalanceBarProps {
  usdBalance: number;
  deduction?: BalanceDeductionEvent | null;
  flash?: boolean;
  onClick?: () => void;
}

const DIGIT_STRIP = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function formatMeterDigits(value: number): string {
  const safe = Math.max(0, Math.round(value * 100) / 100);
  return safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

interface DigitDrumProps {
  fromDigit: number;
  toDigit: number;
  extraTurns: number;
  delayMs: number;
  durationMs: number;
  animateRoll: boolean;
  rollKey: number;
}

/**
 * Single vertical digit wheel modeled after a mechanical water / electricity meter.
 * Physically scrolls through cycles of 0-9 from the exact previous digit to the new digit.
 */
function DigitDrum({
  fromDigit,
  toDigit,
  extraTurns,
  delayMs,
  durationMs,
  animateRoll,
  rollKey,
}: DigitDrumProps) {
  const totalCycles = animateRoll ? Math.max(2, extraTurns + 2) : 1;
  const repeated: string[] = [];
  for (let c = 0; c < totalCycles; c++) {
    repeated.push(...DIGIT_STRIP);
  }

  const startPos = animateRoll ? (totalCycles - 1) * 10 + fromDigit : toDigit;
  const endPos = toDigit;

  const [pos, setPos] = useState<number>(startPos);
  const [withTransition, setWithTransition] = useState(false);

  useEffect(() => {
    if (!animateRoll) {
      setWithTransition(false);
      setPos(endPos);
      return;
    }

    setWithTransition(false);
    setPos(startPos);

    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setWithTransition(true);
        setPos(endPos);
      });
    });

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [rollKey, animateRoll, startPos, endPos]);

  const cellHeightEm = 1.22;

  return (
    <span
      className="relative inline-block overflow-hidden align-top tabular-nums"
      style={{
        height: `${cellHeightEm}em`,
        width: '0.62em',
        lineHeight: `${cellHeightEm}em`,
      }}
      aria-hidden="true"
    >
      <span
        className="flex flex-col items-center will-change-transform"
        style={{
          transform: `translate3d(0, -${pos * cellHeightEm}em, 0)`,
          transition: withTransition
            ? `transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`
            : 'none',
        }}
      >
        {repeated.map((d, i) => (
          <span
            key={i}
            className="block text-center"
            style={{ height: `${cellHeightEm}em`, lineHeight: `${cellHeightEm}em` }}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * Refined matte-obsidian balance card with compact, balanced typography
 * and mechanical water/electricity meter rolling digits on every deduction.
 */
export function UsdBalanceBar({
  usdBalance,
  deduction = null,
  flash = false,
  onClick,
}: UsdBalanceBarProps) {
  const [rollKey, setRollKey] = useState(0);
  const [isRolling, setIsRolling] = useState(false);

  const targetValue = deduction ? deduction.to : usdBalance;
  const fromValue = deduction ? deduction.from : usdBalance;

  const formattedNow = formatMeterDigits(targetValue);
  const formattedFrom = formatMeterDigits(fromValue);

  useEffect(() => {
    if (!deduction) {
      setIsRolling(false);
      return;
    }
    setRollKey(deduction.key);
    setIsRolling(true);

    const doneTimer = window.setTimeout(() => {
      setIsRolling(false);
    }, 2400);
    return () => window.clearTimeout(doneTimer);
  }, [deduction]);

  const maxLen = Math.max(formattedNow.length, formattedFrom.length);
  const paddedNow = formattedNow.padStart(maxLen, '0');
  const paddedFrom = formattedFrom.padStart(maxLen, '0');
  const firstChangedIdx = paddedNow
    .split('')
    .findIndex((ch, idx) => ch !== paddedFrom[idx]);

  const chars = formattedNow.split('');
  const padOffset = maxLen - chars.length;
  const decimalIdx = formattedNow.indexOf('.');

  // Compact, refined sizing matching the clean light centered reference without feeling oversized
  const fontSizePx = chars.length >= 13 ? 21 : chars.length >= 11 ? 23 : 25;

  return (
    <div className="bg-white border-b border-[#ECEEF2]">
      <button
        type="button"
        onClick={onClick}
        className={`w-full px-4 py-3 flex flex-col items-center justify-center bg-white transition-colors hover:bg-[#FCFCFD] active:bg-[#F6F7F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FE2C55] ${
          flash ? 'animate-fade-in' : ''
        }`}
        aria-label={`Total balance: $${formattedNow}`}
      >
        <span className="text-[12px] font-medium text-[#6E7280] leading-[16px] tracking-[-0.005em] mb-0.5">
          Total balance
        </span>

        <div
          className="relative flex items-center justify-center font-display font-bold text-[#161823] tracking-[-0.02em] select-none"
          style={{
            fontSize: fontSizePx,
            lineHeight: '1.2em',
            WebkitMaskImage: isRolling
              ? 'linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%)'
              : undefined,
            maskImage: isRolling
              ? 'linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%)'
              : undefined,
          }}
        >
          <span
            className="mr-[0.18em] font-semibold text-[#555A66]"
            style={{ fontSize: '0.86em' }}
            aria-hidden="true"
          >
            $
          </span>

          <span className="inline-flex items-center tabular-nums" aria-hidden="true">
            {chars.map((ch, idx) => {
              const isDecimalPart = decimalIdx !== -1 && idx >= decimalIdx;

              if (ch === ',' || ch === '.') {
                return (
                  <span
                    key={`sep-${idx}-${chars.length}`}
                    className={`inline-block text-center ${
                      isDecimalPart ? 'text-[#6E7280]' : 'text-[#161823]'
                    }`}
                    style={{
                      width: '0.26em',
                      height: '1.2em',
                      lineHeight: '1.2em',
                    }}
                  >
                    {ch}
                  </span>
                );
              }

              const paddedIdx = idx + padOffset;
              const toDigit = Number(ch);
              const fromChar = paddedFrom[paddedIdx];
              const fromDigit = /\d/.test(fromChar) ? Number(fromChar) : toDigit;

              const inChangedRegion =
                isRolling && firstChangedIdx !== -1 && paddedIdx >= firstChangedIdx;
              const distanceFromFirstChange =
                firstChangedIdx !== -1 ? paddedIdx - firstChangedIdx : 0;

              const extraTurns = inChangedRegion
                ? Math.min(3, Math.max(0, Math.floor(distanceFromFirstChange / 2)))
                : 0;
              const delayMs = inChangedRegion
                ? Math.min(260, distanceFromFirstChange * 40)
                : 0;
              const durationMs = inChangedRegion
                ? Math.min(1850, 900 + distanceFromFirstChange * 130)
                : 0;

              return (
                <span
                  key={`d-${chars.length - idx}-${rollKey}`}
                  className={isDecimalPart ? 'text-[#6E7280]' : 'text-[#161823]'}
                >
                  <DigitDrum
                    fromDigit={fromDigit}
                    toDigit={toDigit}
                    extraTurns={extraTurns}
                    delayMs={delayMs}
                    durationMs={durationMs}
                    animateRoll={inChangedRegion}
                    rollKey={rollKey}
                  />
                </span>
              );
            })}
          </span>
        </div>
      </button>
    </div>
  );
}
