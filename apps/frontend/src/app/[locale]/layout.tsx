import { NextIntlClientProvider } from 'next-intl';
import type { AbstractIntlMessages } from 'next-intl';
import { ReactNode } from 'react';
import { Providers } from '@/components/Providers';
import '../globals.css';

type Props = {
  children: ReactNode;
  params: { locale: string };
};

export default async function LocaleLayout({
  children,
  params,
}: Props) {
  const locale = params.locale ?? 'pt-BR';

  // Tenta carregar mensagens do locale; usa objeto vazio se não encontrar
  let messages: AbstractIntlMessages = {};
  try {
    const mod = await import(`../../messages/${locale}.json`).catch(() => null);
    if (mod && typeof mod === 'object') {
      messages = (mod.default ?? mod) as AbstractIntlMessages;
    }
  } catch {
    messages = {};
  }

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <Providers>
        <a href="#main-content" className="skip-link sr-only">
          Pular para o conteúdo
        </a>
        {children}
      </Providers>
    </NextIntlClientProvider>
  );
}
