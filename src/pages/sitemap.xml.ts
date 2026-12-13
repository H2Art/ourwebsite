import type { APIRoute } from 'astro';
import { cases, services } from '../data/site';
import { url } from '../utils/url';

export const GET: APIRoute = ({ site }) => {
  const paths = [
    '/', '/about/', '/services/', '/cases/',
    ...services.map(({ slug }) => `/services/${slug}/`),
    ...cases.map(({ slug }) => `/cases/${slug}/`),
  ];
  const entries = site && import.meta.env.PUBLIC_NOINDEX !== '1'
    ? paths.map((path) => `<url><loc>${new URL(url(path), site).href}</loc></url>`)
    : [];

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
