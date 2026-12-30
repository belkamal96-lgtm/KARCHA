export interface CoinPackage {
  coins: number;
  price: number;
  label: string;
}

export interface TransactionRecord {
  id: string;
  transactionNumber: string;
  username: string;
  nickname: string;
  avatarUrl: string | null;
  coins: number;
  usdAmount: number;
  balanceBefore: number;
  balanceAfter: number;
  timestamp: number;
  arrivalTimestamp: number;
}

export const PRESET_PACKAGES: CoinPackage[] = [
  { coins: 30, price: 0.31, label: '0.31' },
  { coins: 100, price: 1.05, label: '1.05' },
  { coins: 300, price: 3.15, label: '3.15' },
  { coins: 450, price: 4.69, label: '4.69' },
  { coins: 650, price: 6.75, label: '6.75' },
  { coins: 900, price: 9.35, label: '9.35' },
  { coins: 5000, price: 51.75, label: '51.75' },
];

export const CUSTOM_MIN_COINS = 30;
export const CUSTOM_MAX_COINS = 2500000;
export const CUSTOM_UNIT_RATE = 0.0104;
export const INITIAL_USD_BALANCE = 154687094;

export function calculateCustomPrice(coins: number): number {
  if (!coins || coins <= 0) return 0;
  return Math.round(coins * CUSTOM_UNIT_RATE * 100) / 100;
}

export function formatCoins(value: number): string {
  return value.toLocaleString('en-US');
}

/** Matches custom screen preview format: "$ 20.8", "$ 208", "$ 2,080", "$ 20,800", "$ 0" */
export function formatPriceSpaced(value: number): string {
  if (!value || value <= 0) return '$ 0';
  const rounded = Math.round(value * 100) / 100;
  const hasDecimals = Math.abs(rounded % 1) > 0.0001;
  const formatted = rounded.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 1 : 0,
    maximumFractionDigits: 2,
  });
  return `$ ${formatted}`;
}

/** Matches summary format: "$20,800", "$51.75" */
export function formatPriceTight(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const hasDecimals = Math.abs(rounded % 1) > 0.0001;
  const formatted = rounded.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? (Math.round(rounded * 100) % 10 === 0 ? 1 : 2) : 0,
    maximumFractionDigits: 2,
  });
  return `$${formatted}`;
}

/** Formats USD wallet balance cleanly, keeping cents when non-integer */
export function formatUsdBalance(value: number): string {
  const safe = Math.max(0, Math.round(value * 100) / 100);
  const hasCents = Math.abs(safe % 1) > 0.0001;
  return `$${safe.toLocaleString('en-US', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}
