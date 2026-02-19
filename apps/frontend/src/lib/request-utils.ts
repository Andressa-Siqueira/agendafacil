import { headers } from 'next/headers';

/**
 * Retorna a base URL do request (protocol + host) para montar links absolutos.
 * Usar em Server Components.
 */
export async function getRequestBaseUrl(): Promise<string> {
  const headersList = await headers();
  const host = headersList.get('host') ?? 'localhost:3000';
  const proto = headersList.get('x-forwarded-proto');
  const isLocal = host.startsWith('localhost');
  const scheme = isLocal ? 'http' : proto === 'https' ? 'https' : 'https';
  return `${scheme}://${host}`;
}
