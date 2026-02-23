import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach((cookie) => {
            request.cookies.set(cookie.name, cookie.value);
            response.cookies.set(cookie.name, cookie.value);
          });
        },
      },
    }
  );

  const pathname = request.nextUrl.pathname;
  const validLocales = ['pt-BR', 'en'];
  
  // Parse path segments
  const pathSegments = pathname.split('/').filter(Boolean);
  
  // Skip middleware for:
  // - _next/static, _next/image, favicon.ico, etc.
  // - API routes
  // - auth callbacks
  // - tenant routes (they have their own handling)
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/auth') ||
    pathname.includes('.')
  ) {
    return response;
  }
  
  // Determine route type:
  // /pt-BR or /en - platform
  // /pt-BR/{slug} - tenant (because {slug} is NOT a valid locale)
  let tenantSlug: string | null = null;
  let isPlatform = false;
  let locale = 'pt-BR';
  
  if (pathSegments.length >= 1) {
    const firstSegment = pathSegments[0];
    
    // Check if first segment is a locale (platform route)
    if (validLocales.includes(firstSegment)) {
      locale = firstSegment;
      
      // Check if there's a second segment
      if (pathSegments.length >= 2) {
        const secondSegment = pathSegments[1];
        // If second segment is NOT a locale, it's a tenant route
        if (!validLocales.includes(secondSegment)) {
          tenantSlug = secondSegment;
        }
      } else {
        // Only locale, no second segment - it's platform
        isPlatform = true;
      }
    }
  }

  // If we have a tenantSlug, validate it exists
  if (tenantSlug) {
    try {
      const { data: tenantData, error } = await supabase
        .from('master_tenant')
        .select('*')
        .eq('slug', tenantSlug)
        .eq('is_active', true)
        .single();
      
      if (!error && tenantData) {
        // Store tenant info in headers and cookies for client access
        response.headers.set('x-tenant-id', String(tenantData.id));
        response.headers.set('x-tenant-slug', tenantData.slug);
        response.headers.set('x-tenant-name', tenantData.name);
        response.headers.set('x-tenant-locale', tenantData.default_locale);
        response.headers.set('x-tenant-timezone', tenantData.timezone);
        response.headers.set('x-is-platform', 'false');
        response.headers.set('x-is-tenant', 'true');
        
        // Also set cookies for client-side access
        response.cookies.set('tenant_id', String(tenantData.id), { path: '/' });
        response.cookies.set('tenant_slug', tenantData.slug, { path: '/' });
      }
    } catch (error) {
      console.error('Error validating tenant in middleware:', error);
    }
  } else if (isPlatform) {
    // Platform route - get platform tenant info
    try {
      const { data: platformData } = await supabase
        .from('master_tenant')
        .select('*')
        .eq('is_platform', true)
        .single();
      
      if (platformData) {
        response.headers.set('x-tenant-id', String(platformData.id));
        response.headers.set('x-tenant-slug', '');
        response.headers.set('x-tenant-name', platformData.name);
        response.headers.set('x-tenant-locale', platformData.default_locale);
        response.headers.set('x-tenant-timezone', platformData.timezone);
        response.headers.set('x-is-platform', 'true');
        response.headers.set('x-is-tenant', 'false');
      }
    } catch (error) {
      console.error('Error getting platform tenant:', error);
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\..*$).*)',
  ],
};
