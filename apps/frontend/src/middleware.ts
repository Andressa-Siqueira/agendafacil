import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import createIntlMiddleware from 'next-intl/middleware';

const SUPPORTED_LOCALES = ['pt-BR', 'en'];
const DEFAULT_LOCALE = 'pt-BR';

/**
 * Middleware do next-intl para detecção e roteamento de locale.
 */
const intlMiddleware = createIntlMiddleware({
  locales: SUPPORTED_LOCALES,
  defaultLocale: DEFAULT_LOCALE,
});

/**
 * Cria uma Promise que rejeita após o timeout especificado.
 */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout after ${ms}ms`)), ms),
    ),
  ]);
}

/**
 * Middleware:
 * 1. Ignora arquivos estáticos e rotas de API
 * 2. Atualiza sessão Supabase (refresh de cookies)
 * 3. Delega roteamento de locale ao next-intl
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Ignorar arquivos estáticos, _next e API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/auth') ||
    pathname.includes('.') // arquivos com extensão (favicon.ico, etc.)
  ) {
    return NextResponse.next();
  }

  // Atualizar sessão Supabase (necessário para SSR)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Criar response via intlMiddleware (gerencia locale)
  const response = intlMiddleware(request);

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options),
            );
          },
        },
      });

      // Refresh da sessão com timeout de 3 segundos para não travar o middleware
      await withTimeout(supabase.auth.getUser(), 3000);
    } catch {
      // Ignora erros de timeout ou falha na conexão com Supabase.
      // A sessão será atualizada na próxima requisição bem-sucedida.
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Corresponde a todos os caminhos exceto:
     * - _next/static (arquivos estáticos)
     * - _next/image (otimização de imagens)
     * - favicon.ico
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
