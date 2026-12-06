// Сайт может жить не в корне домена (GitHub Pages: /ourwebsite/), поэтому внутренние ссылки строим от base.
const base = import.meta.env.BASE_URL.replace(/\/+$/, '');

export function url(path: string): string {
  return base + path;
}

export function stripBase(pathname: string): string {
  const rest = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  return rest.replace(/\/+$/, '') || '/';
}
