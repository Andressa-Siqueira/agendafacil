import { redirect } from 'next/navigation';
import { DEFAULT_LOCALE } from '@/config/locale';

/**
 * Raiz do app: redireciona para a página de login com locale.
 */
export default function RootPage() {
  redirect(`/${DEFAULT_LOCALE}/login`);
}
