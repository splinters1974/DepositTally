/* Stops a production build until the legal details are confirmed. Previews are never blocked. */
import { operatorConfirmed, site } from '../src/data/site.mjs';
if (process.env.PRIVATE_STAGING === 'true') {
  if (site.live) { console.error('PRIVATE_STAGING and PUBLIC_SITE_LIVE cannot both be true.'); process.exit(1); }
  console.log('Private staging build. Keep Netlify login protection on.');
} else if (process.env.CONTEXT === 'production') {
  const missing = [];
  if (!operatorConfirmed) missing.push('operator details in src/data/site.mjs');
  if (!site.live) missing.push('PUBLIC_SITE_LIVE=true');
  if ((process.env.ADMIN_PASSWORD || '').length < 14) missing.push('ADMIN_PASSWORD (14 characters or more)');
  if (missing.length) { console.error('Launch blocked. Still needed:\n- ' + missing.join('\n- ')); process.exit(1); }
}
console.log('Launch check passed for', process.env.CONTEXT || 'local');
