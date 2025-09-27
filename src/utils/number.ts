
export function parseRusNumber(v?: string): number | null {
  if (v == null) return null;
  const s = v.replace(/\s+/g, '').replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function parseIntSafe(v?: string): number | null {
  if (v == null) return null;
  const n = parseInt(v.replace(/\s+/g, ''), 10);
  return Number.isFinite(n) ? n : null;
}
