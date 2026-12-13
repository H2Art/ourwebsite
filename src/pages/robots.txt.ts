import type { APIRoute } from 'astro';
import { url } from '../utils/url';

export const GET: APIRoute = ({ site }) => {
  const sitemap = site && import.meta.env.PUBLIC_NOINDEX !== '1'
    ? `Sitemap: ${new URL(url('/sitemap.xml'), site).href}\n`
    : '';

  return new Response(`User-agent: *\nAllow: /\n${sitemap}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
