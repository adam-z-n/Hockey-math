// Decimal-safe helpers. Answers can be whole numbers, decimals or below zero.
export const round = (n, places = 4) => Math.round(n * 10 ** places) / 10 ** places;
export const same = (a, b) => Math.abs(a - b) < 1e-9;
// 2.5 → "2.5", -3 → "−3", 0.92 → "0.92"
export const fmt = (n) => { const v = round(n); return v < 0 ? `−${-v}` : String(v); };
// Hockey style for rates: 0.92 → ".920"
export const pct = (n) => (n >= 1 ? '1.000' : n.toFixed(3).replace(/^0/, ''));
