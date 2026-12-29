import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { getSupabaseConfig, isSupabaseConfigured } from './src/lib/supabase/config';

export async function proxy(request) {
  if (request.nextUrl.pathname === '/') {
    const response = NextResponse.redirect(new URL('/dashboard', request.url));
    
    // Tambahkan ini untuk mematikan cache agar saat di-refresh langsung redirect
    response.headers.set('x-middleware-cache', 'no-cache');
    
    return response;
  }

  const { pathname, search } = request.nextUrl;
  const requiresLogin =
    pathname === '/dashboard/riwayat' ||
    pathname === '/dashboard/profile' ||
    /^\/dashboard\/destinasi\/[^/]+\/tiket$/.test(pathname);

  if (requiresLogin) {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: 'Supabase belum dikonfigurasi. Isi variabel lingkungan Supabase terlebih dahulu.' },
        { status: 503 }
      );
    }

    const { url, publishableKey } = getSupabaseConfig();
    let response = NextResponse.next({ request });
    const refreshedCookies = [];
    const supabase = createServerClient(url, publishableKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            refreshedCookies.push({ name, value, options });
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const { data: { user }, error } = await supabase.auth.getUser();
    if (error && error.name !== 'AuthSessionMissingError') {
      return NextResponse.json(
        { error: 'Tidak dapat memverifikasi sesi Supabase.', details: error.message },
        { status: 503 }
      );
    }

    if (!user) {
      const loginUrl = new URL('/auth', request.url);
      loginUrl.searchParams.set('returnTo', `${pathname}${search}`);
      const redirect = NextResponse.redirect(loginUrl);
      refreshedCookies.forEach(({ name, value, options }) => {
        redirect.cookies.set(name, value, options);
      });
      return redirect;
    }

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/dashboard/riwayat', '/dashboard/profile', '/dashboard/destinasi/:slug/tiket'],
};
