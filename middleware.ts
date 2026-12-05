import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

type CookieToSet = { name: string; value: string; options: CookieOptions };

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list: CookieToSet[]) =>
          list.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options)
          ),
      },
    }
  );

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  console.log('[MW]', req.nextUrl.pathname, 'user:', user?.id, 'authErr:', authErr?.message);

  const protectedPrefixes = ['/account', '/admin'];
  const needsAuth = protectedPrefixes.some(p => req.nextUrl.pathname.startsWith(p));

  if (needsAuth && !user) {
    console.log('[MW] no user → /auth/login');
    return NextResponse.redirect(new URL('/auth/login', req.url));
  }

  if (req.nextUrl.pathname.startsWith('/admin') && user) {
    const { data, error } = await supabase
      .from('users').select('role').eq('id', user.id).single();
    console.log('[MW] /admin role check:', { data, error: error?.message });

    if (data?.role !== 'admin') {
      console.log('[MW] role !== admin → /');
      return NextResponse.redirect(new URL('/', req.url));
    }
  }

  return res;
}

export const config = { matcher: ['/account/:path*', '/admin/:path*'] };
