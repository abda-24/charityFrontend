// Backend response shapes vary (bare array, { data }, { items }, paged
// envelopes). These helpers normalize defensively so pages don't crash.

export const pickArray = (source, ...keys) => {
  if (Array.isArray(source)) return source;
  if (!source || typeof source !== 'object') return [];
  for (const k of keys) {
    if (Array.isArray(source[k])) return source[k];
  }
  if (Array.isArray(source.data)) return source.data;
  if (Array.isArray(source.items)) return source.items;
  if (Array.isArray(source.results)) return source.results;
  return [];
};

export const num = (...candidates) => {
  for (const c of candidates) {
    const n = typeof c === 'string' ? Number(c.replace(/,/g, '')) : c;
    if (typeof n === 'number' && !Number.isNaN(n)) return n;
  }
  return undefined;
};

export const percent = (current, target) => {
  const c = num(current);
  const t = num(target);
  if (c === undefined || !t) return 0;
  return Math.min(100, Math.max(0, Math.round((c / t) * 100)));
};

export const formatAmount = (value) => {
  const n = num(value);
  if (n === undefined) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString('ar-EG');
};

export const formatDate = (raw) => {
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('ar-EG');
};

// Hours between two dates; null when either date is invalid.
export const hoursBetween = (start, end) => {
  if (!start || !end) return null;
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e < s) return null;
  return Math.round((e - s) / 3_600_000);
};
