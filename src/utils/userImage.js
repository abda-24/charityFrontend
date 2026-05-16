const API_BASE =
  import.meta.env.VITE_API_URL || 'https://alkhairplatform.runasp.net';

const isAbsolute = (url) =>
  url.startsWith('http') || url.startsWith('blob:') || url.startsWith('data:');

export const resolveAvatarUrl = (raw) => {
  if (!raw || raw === 'null' || raw === 'undefined') return null;
  if (isAbsolute(raw)) return raw;
  return raw.startsWith('/') ? `${API_BASE}${raw}` : `${API_BASE}/${raw}`;
};
