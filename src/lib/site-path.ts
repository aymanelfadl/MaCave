const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

export function sitePath(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${basePath}${normalizedPath}`;
}

export function siteNavigationLink(href: string, pathname: string) {
  if (!href.startsWith('/') || href.startsWith('//')) return { href };

  const route = href.split(/[?#]/, 1)[0];
  const target = sitePath(route).replace(/\/$/, '');
  const current = pathname.replace(/\/$/, '');
  let state: 'page' | 'location' | undefined;
  if (target === current) state = 'page';
  else if (route !== '/' && current.startsWith(`${target}/`)) state = 'location';

  return { href: sitePath(href), 'aria-current': state };
}
