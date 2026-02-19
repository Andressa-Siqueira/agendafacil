import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AgendaFácil',
  description: 'Auto-agendamento para serviços públicos',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
