/* Analytics loads only if a GA ID is set and the visitor agrees. Events carry no personal data. */
const KEY = 'dt-consent';
const id = document.body.dataset.ga;
export const consent = { get() { try { return localStorage.getItem(KEY); } catch { return null; } }, set(v) { try { localStorage.setItem(KEY, v); } catch { /* storage unavailable */ } } };
let started = false;
export function startAnalytics() {
  if (!id || started) return; started = true;
  window[`ga-disable-${id}`] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('js', new Date());
  window.gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`; document.head.append(s);
}
export function stopAnalytics() {
  if (!id) return; window[`ga-disable-${id}`] = true;
  for (const c of document.cookie.split('; ')) { const n = c.split('=')[0]; if (n.startsWith('_ga')) for (const d of ['', `; domain=${location.hostname}`, `; domain=.${location.hostname}`]) document.cookie = `${n}=; path=/; max-age=0${d}`; }
}
const once = new Set();
export function track(name, params = {}, { single = false } = {}) {
  if (single && once.has(name)) return; once.add(name);
  document.dispatchEvent(new CustomEvent('dt:event', { detail: { name, params } }));
  if (started && consent.get() === 'yes') window.gtag('event', name, params);
}
