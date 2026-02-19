import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = (await requestLocale) ?? 'pt-BR';

  let messages;
  try {
    messages = (await import(`./messages/${locale}.json`)).default;
  } catch {
    // Fallback para pt-BR se o locale não for encontrado
    messages = (await import('./messages/pt-BR.json')).default;
  }

  return {
    locale,
    messages,
  };
});
