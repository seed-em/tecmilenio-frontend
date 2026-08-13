import { NextResponse, type NextRequest } from 'next/server';

type Locale = 'es' | 'en';

async function detectLocale(req: NextRequest): Promise<Locale> {
  // 1) Cookie set by app
  const cookieLocale = req.cookies.get('geo-locale')?.value;
  if (cookieLocale === 'en' || cookieLocale === 'es') return cookieLocale;

  // 2) Geolocation (Vercel Edge) if available
  const geo = (req as unknown as { geo?: { country?: string } }).geo;
  const cc = geo?.country;
  if (cc) {
    const enCountries = ["US", "CA", "GB", "UK", "IE", "AU", "NZ"];
    if (enCountries.includes(cc.toUpperCase())) return 'en';
    return 'es';
  }

  // 2.5) External IP geolocation as fallback (may add latency)
  try {
    const res = await fetch('https://ipapi.co/json/', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const ipCc = (data && typeof data.country_code === 'string') ? data.country_code : undefined;
      if (ipCc) {
        const enCountries = ["US", "CA", "GB", "UK", "IE", "AU", "NZ"];
        if (enCountries.includes(String(ipCc).toUpperCase())) return 'en';
        return 'es';
      }
    }
  } catch {}

  // 3) Accept-Language header
  const accept = req.headers.get('accept-language') || '';
  if (/^en/i.test(accept)) return 'en';

  // 4) default
  return 'es';
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Ignore Next internals and API
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/assets') ||
    pathname.startsWith('/imagotipos')
  ) {
    return NextResponse.next();
  }

  const segments = pathname.split('/').filter(Boolean);
  const maybeLocale = segments[0]?.toLowerCase();

  // If path already has locale prefix, keep it as-is (URLs must remain /es|/en)
  if (maybeLocale === 'es' || maybeLocale === 'en') {
    const locale = maybeLocale as Locale;
    // Persist locale as cookie for client/server convenience
    const res = NextResponse.next();
    res.cookies.set('geo-locale', locale, { path: '/', sameSite: 'lax' });
    return res;
  }

  // No locale prefix => redirect to detected locale
  const detected = await detectLocale(req);
  const redirectUrl = new URL(`/${detected}${pathname}${search}`, req.url);
  return NextResponse.redirect(redirectUrl, 302);
}

export const config = {
  matcher: [
    // Excluir rutas internas y estáticos manejados por Next sin usar grupos de captura
    '/((?!api|_next/static|_next/image|_next/data|favicon.ico|assets|imagotipos|sitemap.xml|robots.txt).*)',
  ],
};
