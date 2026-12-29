import { consent, startAnalytics, stopAnalytics, track } from './track.js';
const btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
const toggle = (open) => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? 'Close' : 'Menu'; };
btn.addEventListener('click', () => toggle(!nav.classList.contains('open')));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); btn.focus(); } });

const box = document.querySelector('.consent');
if (consent.get() === 'yes') startAnalytics(); else if (box && consent.get() !== 'no') box.hidden = false;
document.querySelectorAll('[data-consent]').forEach((b) => b.addEventListener('click', () => { const yes = b.dataset.consent === 'yes'; consent.set(yes ? 'yes' : 'no'); box.hidden = true; if (yes) startAnalytics(); else stopAnalytics(); }));
document.querySelector('[data-cookie-settings]')?.addEventListener('click', () => { box.hidden = false; box.querySelector('button').focus(); });

/* Carry campaign tags to the next page in the link itself, so nothing is stored on the device. */
const here = new URLSearchParams(location.search); const utm = [...here].filter(([k]) => /^utm_(source|medium|campaign|content|term)$/.test(k));
if (utm.length) document.querySelectorAll('a[href^="/"]').forEach((a) => { const u = new URL(a.href); if (/\.\w+$/.test(u.pathname)) return; utm.forEach(([k, v]) => u.searchParams.has(k) || u.searchParams.set(k, v.slice(0, 120))); a.href = u.pathname + u.search + u.hash; });

if (location.pathname === '/pricing/') track('pricing_view');
document.querySelectorAll('a[href$=".xlsx"]').forEach((a) => a.addEventListener('click', () => track('template_download')));
