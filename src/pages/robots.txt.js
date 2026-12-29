import { site } from '../data/site.mjs';
export const GET = () => new Response(site.live ? `User-agent: *\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${site.url}/sitemap-index.xml\n` : 'User-agent: *\nDisallow: /\n');
