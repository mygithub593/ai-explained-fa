// Shared data and utilities for vector chapter widgets

export interface VectorItem {
  name: string;
  emoji: string;
  values: number[];
}

export interface VectorDomain {
  id: string;
  label: string;
  properties: string[];
  items: VectorItem[];
}

// --- Utility functions ---

export function vecDot(a: number[], b: number[]): number {
  return a.reduce((s, x, i) => s + x * b[i], 0);
}

export function vecMagnitude(v: number[]): number {
  return Math.sqrt(v.reduce((s, x) => s + x * x, 0));
}

export function vecNormalize(v: number[]): number[] {
  const m = vecMagnitude(v);
  if (m < 0.001) return v.map(() => 0);
  return v.map((x) => x / m);
}

// --- Domain data ---

// All vectors are pre-normalized to unit length (dot product with self = 1)
const ANIMALS: VectorItem[] = [
  { name: "خرس",   emoji: "\u{1F43B}", values: [0.51, 0.48, 0.45, 0.28, 0.23, 0.42] },
  { name: "خرگوش", emoji: "\u{1F430}", values: [0.07, 0.01, 0.45, 0.71, 0.52, 0.11] },
  { name: "کوسه",  emoji: "\u{1F988}", values: [0.55, 0.65, 0.00, 0.00, 0.51, 0.14] },
  { name: "موش",   emoji: "\u{1F42D}", values: [0.03, 0.06, 0.38, 0.51, 0.76, 0.13] },
  { name: "عقاب",  emoji: "\u{1F985}", values: [0.30, 0.51, 0.04, 0.02, 0.81, 0.04] },
  { name: "فیل",   emoji: "\u{1F418}", values: [0.67, 0.21, 0.03, 0.27, 0.10, 0.65] },
  { name: "مار",   emoji: "\u{1F40D}", values: [0.20, 0.84, 0.00, 0.02, 0.50, 0.05] },
  { name: "گربه",  emoji: "\u{1F431}", values: [0.11, 0.21, 0.54, 0.61, 0.50, 0.18] },
  { name: "سگ",    emoji: "\u{1F415}", values: [0.31, 0.14, 0.49, 0.63, 0.38, 0.31] },
];

const RPG_CHARACTERS: VectorItem[] = [
  { name: "جنگجو",   emoji: "\u{2694}\u{FE0F}",  values: [0.61, 0.20, 0.14, 0.58, 0.41, 0.27] },
  { name: "جادوگر",  emoji: "\u{1F9D9}",         values: [0.14, 0.64, 0.54, 0.20, 0.07, 0.47] },
  { name: "یاغی",    emoji: "\u{1F5E1}\u{FE0F}", values: [0.31, 0.25, 0.38, 0.25, 0.59, 0.53] },
  { name: "درمانگر", emoji: "\u{2728}",          values: [0.11, 0.59, 0.66, 0.15, 0.22, 0.37] },
  { name: "شوالیه",  emoji: "\u{1F6E1}\u{FE0F}", values: [0.53, 0.39, 0.33, 0.59, 0.26, 0.20] },
  { name: "تکاور",   emoji: "\u{1F3F9}",         values: [0.40, 0.23, 0.30, 0.34, 0.57, 0.50] },
];

const FOODS: VectorItem[] = [
  { name: "پیتزا", emoji: "\u{1F355}", values: [0.49, 0.12, 0.43, 0.52, 0.41, 0.35] },
  { name: "سالاد", emoji: "\u{1F957}", values: [0.11, 0.05, 0.21, 0.16, 0.90, 0.32] },
  { name: "بستنی", emoji: "\u{1F368}", values: [0.04, 0.72, 0.11, 0.30, 0.08, 0.61] },
  { name: "سوشی",  emoji: "\u{1F363}", values: [0.49, 0.24, 0.41, 0.16, 0.61, 0.37] },
  { name: "برگر",  emoji: "\u{1F354}", values: [0.53, 0.21, 0.47, 0.50, 0.30, 0.33] },
  { name: "میوه",  emoji: "\u{1F34E}", values: [0.04, 0.59, 0.08, 0.08, 0.76, 0.21] },
  { name: "کیک",   emoji: "\u{1F370}", values: [0.20, 0.61, 0.27, 0.41, 0.10, 0.58] },
];

const INSTRUMENTS: VectorItem[] = [
  { name: "گیتار",   emoji: "\u{1F3B8}", values: [0.44, 0.38, 0.47, 0.25, 0.53, 0.31] },
  { name: "پیانو",   emoji: "\u{1F3B9}", values: [0.31, 0.50, 0.56, 0.12, 0.37, 0.43] },
  { name: "درامز",   emoji: "\u{1FA98}", values: [0.65, 0.14, 0.21, 0.62, 0.27, 0.24] },
  { name: "ویولن",   emoji: "\u{1F3BB}", values: [0.18, 0.54, 0.51, 0.09, 0.42, 0.48] },
  { name: "ترومپت",  emoji: "\u{1F3BA}", values: [0.60, 0.35, 0.28, 0.42, 0.39, 0.32] },
  { name: "فلوت",    emoji: "\u{1FA88}", values: [0.10, 0.51, 0.48, 0.07, 0.55, 0.44] },
];

export const ANIMAL_DOMAIN: VectorDomain = {
  id: "animals",
  label: "حیوانات",
  properties: ["بزرگ", "ترسناک", "پرمو", "بغل‌کردنی", "سریع", "تپل"],
  items: ANIMALS,
};

export const RPG_DOMAIN: VectorDomain = {
  id: "rpg",
  label: "شخصیت‌های بازی",
  properties: ["قدرت", "جادو", "خرد", "دفاع", "سرعت", "مخفی‌کاری"],
  items: RPG_CHARACTERS,
};

export const FOOD_DOMAIN: VectorDomain = {
  id: "foods",
  label: "غذاها",
  properties: ["خوش‌طعم", "شیرین", "سیرکننده", "چرب", "سالم", "غنی"],
  items: FOODS,
};

export const INSTRUMENT_DOMAIN: VectorDomain = {
  id: "instruments",
  label: "سازها",
  properties: ["بلند", "ملودیک", "گستره", "ریتمیک", "قابل‌حمل", "پیچیده"],
  items: INSTRUMENTS,
};

export const VECTOR_DOMAINS: VectorDomain[] = [
  ANIMAL_DOMAIN,
  RPG_DOMAIN,
  FOOD_DOMAIN,
  INSTRUMENT_DOMAIN,
];

// --- Similarity labels ---

/** Labels for the arrows tab — full -1 to 1 range */
export function directionSimilarityLabel(sim: number): { text: string; color: string } {
  if (sim > 0.999) return { text: "یکسان!", color: "#22c55e" };
  if (sim > 0.97) return { text: "تقریباً یکسان!", color: "#22c55e" };
  if (sim > 0.9) return { text: "بسیار مشابه", color: "#22c55e" };
  if (sim > 0.75) return { text: "نسبتاً مشابه", color: "#86efac" };
  if (sim > 0.5) return { text: "تا حدی مشابه", color: "#94a3b8" };
  if (sim > 0.25) return { text: "کم‌شباهت", color: "#94a3b8" };
  if (sim > -0.25) return { text: "بسیار متفاوت", color: "#f97316" };
  if (sim > -0.5) return { text: "مخالف", color: "#ef4444" };
  if (sim > -0.9) return { text: "نسبتاً متضاد", color: "#ef4444" };
  if (sim > -0.97) return { text: "بسیار متضاد", color: "#ef4444" };
  return { text: "کاملاً متضاد!", color: "#ef4444" };
}

/** Labels for domain item comparisons — compressed scale for positive-only vectors */
export function itemSimilarityLabel(sim: number): { text: string; color: string } {
  if (sim > 0.999) return { text: "یکسان!", color: "#22c55e" };
  if (sim > 0.95) return { text: "بسیار مشابه", color: "#22c55e" };
  if (sim > 0.88) return { text: "نسبتاً مشابه", color: "#86efac" };
  if (sim > 0.78) return { text: "تا حدی مشابه", color: "#94a3b8" };
  if (sim > 0.65) return { text: "کمی مشابه", color: "#94a3b8" };
  if (sim > 0.5) return { text: "کم‌شباهت", color: "#f97316" };
  if (sim > 0.38) return { text: "نسبتاً متفاوت", color: "#f97316" };
  return { text: "بسیار متفاوت", color: "#ef4444" };
}

/** Color for individual product values in comparison columns */
export function productColor(product: number, maxProduct: number): string {
  if (maxProduct === 0) return "#888";
  const t = Math.max(0, Math.min(1, product / maxProduct));
  const r = Math.round(220 - 140 * t);
  const g = Math.round(80 + 120 * t);
  const b = Math.round(80 - 20 * t);
  return `rgb(${r},${g},${b})`;
}
