export function encodeToBase64(text: string): string {
  if (typeof window === 'undefined') return '';
  return btoa(unescape(encodeURIComponent(text)));
}

export function decodeFromBase64(encoded: string): string {
  try {
    return decodeURIComponent(escape(atob(encoded)));
  } catch {
    return '';
  }
}

export function buildShareUrl(leftJson: string, rightJson: string): string {
  const base = window.location.origin + window.location.pathname;
  const a = encodeToBase64(leftJson);
  const b = encodeToBase64(rightJson);
  return `${base}?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`;
}

export function parseShareUrl(): { left: string; right: string } | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const a = params.get('a');
  const b = params.get('b');
  if (!a || !b) return null;
  return { left: decodeFromBase64(a), right: decodeFromBase64(b) };
}
