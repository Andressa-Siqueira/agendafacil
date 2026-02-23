import { redirect } from 'next/navigation';
import { DEFAULT_LOCALE } from '@/config/locale';

/**
 * Raiz do app: redireciona para a página master com locale.
 */
export default function RootPage() {
  // Redirect to master login with locale
  redirect(`/${DEFAULT_LOCALE}`);
}
