// What the visitor chose last time. Storage can be blocked, and the site works without it.
export function recall(key) { try { return localStorage.getItem(key); } catch { return null; } }
export function remember(key, value) { try { localStorage.setItem(key, value); } catch { /* not kept */ } }
export function startsDark() {
  const saved = recall('mode');
  return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
}
export function homeHemisphere(hemisphereOf) {
  const saved = recall('hemisphere');
  if (saved === 'north' || saved === 'south') return saved;
  let zone = ''; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* unknown */ }
  return hemisphereOf(zone);
}
