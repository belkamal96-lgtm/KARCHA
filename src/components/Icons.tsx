import React from 'react';

/** Crisp TikTok Gold Coin icon matching the video's warm amber coin mark */
export function TikTokCoinIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="11" fill="#F6C33D" />
      <circle cx="12" cy="12" r="9.4" fill="#F9CF50" stroke="#E5A21A" strokeWidth="1.2" />
      <path
        d="M12.95 7.2c.16 1.05.9 1.98 1.97 2.26.35.09.72.12 1.08.11v1.87a4.7 4.7 0 0 1-2.66-.82v3.35c0 2.02-1.64 3.63-3.67 3.63-2.02 0-3.67-1.61-3.67-3.63 0-1.99 1.62-3.61 3.63-3.63.16 0 .32.01.48.03v1.92a1.75 1.75 0 0 0-.48-.07c-.96 0-1.74.78-1.74 1.75s.78 1.75 1.74 1.75c.97 0 1.76-.78 1.76-1.75V7.2h1.56Z"
        fill="#FFFFFF"
      />
      <circle cx="12" cy="12" r="10.5" stroke="#E29E14" strokeWidth="0.6" strokeOpacity="0.55" />
    </svg>
  );
}

/** Outlined shield with checkmark (Recharge / Pay now / Secure payment) */
export function ShieldCheckIcon({
  size = 18,
  color = 'currentColor',
  strokeWidth = 1.9,
  className = '',
}: {
  size?: number;
  color?: string;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 2.8 4.8 5.9v5.4c0 4.6 3.06 8.85 7.2 9.9 4.14-1.05 7.2-5.3 7.2-9.9V5.9L12 2.8Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="m8.8 11.9 2.2 2.2 4.3-4.3"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Help (?) circle outline icon matching header */
export function HelpCircleIcon({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" stroke="#161823" strokeWidth="1.75" />
      <path
        d="M9.6 9.35a2.45 2.45 0 0 1 4.78.75c0 1.65-2.38 2.1-2.38 3.65"
        stroke="#161823"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16.9" r="1.05" fill="#161823" />
    </svg>
  );
}

/** Exact backspace key icon shown in Custom keypad */
export function BackspaceKeyIcon({ className = '' }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M8.5 6.2H19a1.8 1.8 0 0 1 1.8 1.8v8a1.8 1.8 0 0 1-1.8 1.8H8.5L3.6 12l4.9-5.8Z"
        fill="#8E9099"
      />
      <path
        d="m11.5 9.6 4.2 4.8m0-4.8-4.2 4.8"
        stroke="#F8F8F8"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Subtle muted TikTok watermark beneath Exchange row */
export function TikTokWatermark() {
  return (
    <div className="flex items-center justify-center gap-1 select-none pointer-events-none opacity-[0.14] py-4">
      <svg width="16" height="18" viewBox="0 0 24 26" fill="none" aria-hidden="true">
        <path
          d="M16.6 1h-3.8v16.7a3.45 3.45 0 1 1-2.4-3.29V10.5a7.25 7.25 0 1 0 6.2 7.17V8.73A9.1 9.1 0 0 0 22 10.45V6.64a5.4 5.4 0 0 1-5.4-5.64Z"
          fill="#161823"
        />
      </svg>
      <span className="text-[19px] font-bold tracking-[-0.03em] text-[#161823] leading-none">
        TikTok
      </span>
    </div>
  );
}

/** Iconic dual-dot overlapping cyan/coral-pink loader */
export function TikTokDotsLoader({
  darkSurface = false,
  scale = 1,
}: {
  darkSurface?: boolean;
  scale?: number;
}) {
  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: 32 * scale, height: 18 * scale }}
      role="status"
      aria-label="Loading"
    >
      <span
        className={`absolute rounded-full ${darkSurface ? 'tt-dot-cyan-dark' : 'tt-dot-cyan'}`}
        style={{
          width: 11 * scale,
          height: 11 * scale,
          backgroundColor: '#25F4EE',
        }}
      />
      <span
        className={`absolute rounded-full ${darkSurface ? 'tt-dot-red-dark' : 'tt-dot-red'}`}
        style={{
          width: 11 * scale,
          height: 11 * scale,
          backgroundColor: '#FE2C55',
        }}
      />
    </div>
  );
}

/** Thin white spinner for active red CTA buttons */
export function WhiteButtonSpinner() {
  return (
    <span
      className="inline-block w-[18px] h-[18px] rounded-full border-[2.2px] border-white/35 border-t-white animate-arc-spin"
      aria-hidden="true"
    />
  );
}

/** Blue circular arc spinner for "Processing your payment" / "Checking account security" */
export function BlueArcSpinner({ size = 34, strokeWidth = 2.6 }: { size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="animate-arc-spin"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="transparent"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#0A3DB8"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={`${circumference * 0.34} ${circumference * 0.66}`}
      />
    </svg>
  );
}

/** Larger SafeKey blue C-arc verifying spinner */
export function SafeKeyArcSpinner({ size = 56 }: { size?: number }) {
  const strokeWidth = 3.6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="animate-safekey-spin"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#006FCF"
        strokeWidth={strokeWidth}
        strokeLinecap="butt"
        strokeDasharray={`${circumference * 0.72} ${circumference * 0.28}`}
      />
    </svg>
  );
}

/** Compact blue American Express style card mark */
export function AmexCardBadge() {
  return (
    <div
      className="w-[34px] h-[22px] rounded-[2.5px] bg-[#006FCF] flex flex-col items-end justify-center pr-[2.5px] overflow-hidden shrink-0"
      aria-hidden="true"
    >
      <span className="text-[4.6px] font-extrabold leading-[1.05] tracking-[0.02em] text-white font-display">
        AMERICAN
      </span>
      <span className="text-[4.6px] font-extrabold leading-[1.05] tracking-[0.02em] text-white font-display">
        EXPRESS
      </span>
    </div>
  );
}

/** Square blue American Express splash badge used in verification sequence */
export function AmexBigSquare({ size = 90 }: { size?: number }) {
  const isSmall = size < 50;
  return (
    <div
      className="bg-[#006FCF] flex flex-col items-end justify-center shrink-0 select-none"
      style={{
        width: size,
        height: size,
        paddingRight: isSmall ? 3 : 6,
      }}
    >
      <span
        className="font-extrabold text-white tracking-[0.01em] font-display leading-[1.02]"
        style={{ fontSize: isSmall ? 5.6 : 12.2 }}
      >
        AMERICAN
      </span>
      <span
        className="font-extrabold text-white tracking-[0.01em] font-display leading-[1.02]"
        style={{ fontSize: isSmall ? 5.6 : 12.2 }}
      >
        EXPRESS
      </span>
    </div>
  );
}

/** Clean PayPal double-P icon mark */
export function PayPalBadge() {
  return (
    <div className="w-[34px] h-[22px] flex items-center justify-center shrink-0" aria-hidden="true">
      <svg width="20" height="22" viewBox="0 0 24 26" fill="none">
        <path
          d="M7.8 22.8 8.7 17h-3l2.6-14.2c.1-.5.5-.8 1-.8h6.8c2.9 0 4.6 1.5 4.2 4.3-.4 3.2-2.6 5.2-6 5.2h-2.5l-1.1 6.7-.7 4.6H7.8Z"
          fill="#003087"
        />
        <path
          d="M11.6 18.2l.8-5h2.2c3 0 5-1.7 5.5-4.6.4-2.1-.6-3.7-2.6-4.2.5.8.6 1.9.4 3.1-.5 3.2-2.7 5.2-6 5.2h-2.1l-1.2 7.2-.4 2.5h2.7l.7-4.2Z"
          fill="#0079C1"
          fillOpacity="0.92"
        />
      </svg>
    </div>
  );
}
