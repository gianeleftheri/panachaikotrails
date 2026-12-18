import type { APIContext } from 'astro';

const MOBILE_HOST = 'mb.panachaikotrails.gr';
const DESKTOP_HOSTS = new Set(['panachaikotrails.gr', 'www.panachaikotrails.gr']);
const COOKIE = 'pt_display';

export function isPhone(headers: Headers): boolean {
  const agent = headers.get('user-agent') || '';
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(agent)) return false;
  return headers.get('sec-ch-ua-mobile') === '?1' || /iPhone|iPod|Android.*Mobile|Windows Phone|Mobile Safari/i.test(agent);
}

export function mobileView(ctx: Pick<APIContext, 'url' | 'request' | 'cookies'>): boolean {
  const explicit = ctx.url.searchParams.get('view');
  if (explicit === 'mobile' || explicit === 'desktop') {
    ctx.cookies.set(COOKIE, explicit, { path: '/', maxAge: 60 * 60 * 24 * 180, sameSite: 'lax', httpOnly: true, secure: ctx.url.protocol === 'https:' });
    return explicit === 'mobile';
  }
  if (ctx.url.hostname === MOBILE_HOST) return true;
  const preference = ctx.cookies.get(COOKIE)?.value;
  if (preference === 'desktop' || preference === 'mobile') return preference === 'mobile';
  return isPhone(ctx.request.headers);
}

/** Switch on only after the mobile domain has valid DNS and TLS. */
export function mobileDomainRedirect(url: URL, enabled: boolean, mobile: boolean, maintenance: boolean): URL | null {
  if (!enabled || !mobile || maintenance || !DESKTOP_HOSTS.has(url.hostname)) return null;
  const target = new URL(url.pathname + url.search, 'https://' + MOBILE_HOST);
  target.searchParams.delete('view');
  return target;
}
