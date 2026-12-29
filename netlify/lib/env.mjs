export const env = (k) => (globalThis.Netlify?.env?.get(k) ?? process.env[k]) || '';
/* Live means the published site, unless it is still private staging behind the Netlify login. */
export const isLive = (context) => context?.deploy?.context === 'production' && env('PRIVATE_STAGING') !== 'true';
