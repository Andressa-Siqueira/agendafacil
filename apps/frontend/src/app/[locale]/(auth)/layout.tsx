import type { ReactNode } from 'react';
import Link from 'next/link';
import { Calendar } from 'lucide-react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <div className="grid grid-cols-1 lg:grid-cols-2 w-full min-h-screen">
        <div className="flex flex-col min-h-screen bg-white lg:border-r lg:border-dashed lg:border-[#b8b0d8]/60">
          <main
            id="main-content"
            className="flex-1 flex flex-col items-center justify-center px-6 py-10 lg:px-12"
          >
            <div className="w-full max-w-sm">
              <Link
                href="/"
                className="mb-10 inline-flex items-center gap-2 text-neutral-900"
              >
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-gov-blue-50 text-gov-blue-600 border border-gov-blue-200">
                  <Calendar className="h-4 w-4" />
                </span>
                <span className="text-sm font-extrabold tracking-tight">
                  AgendaFácil
                </span>
              </Link>

              {children}
            </div>
          </main>

          <footer className="py-5 px-6 lg:px-12 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs justify-center lg:justify-start border-t border-gray-100">
            <Link href="/manual" className="text-gov-blue-600 hover:text-gov-blue-700 hover:underline underline-offset-4">
              Manual de Usuário
            </Link>
            <Link href="/terms" className="text-gov-blue-600 hover:text-gov-blue-700 hover:underline underline-offset-4">
              Termos de Uso
            </Link>
            <Link href="/privacy" className="text-gov-blue-600 hover:text-gov-blue-700 hover:underline underline-offset-4">
              Política de Privacidade
            </Link>
          </footer>
        </div>

        <div className="relative hidden overflow-hidden lg:flex items-center justify-center bg-[#EDEAFB] min-h-screen">
          <svg aria-hidden="true" className="pointer-events-none absolute right-14 top-14 h-8 w-8 text-gray-400/60" viewBox="0 0 24 24">
            <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div className="pointer-events-none absolute left-10 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full border-2 border-gray-400/50" />
          <svg aria-hidden="true" className="pointer-events-none absolute right-10 bottom-10 h-5 w-5 text-gray-400/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="relative z-10 w-[480px] max-w-[85%] px-4">
            <svg viewBox="0 0 480 380" className="h-auto w-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <ellipse cx="240" cy="180" rx="190" ry="155" fill="#DDD8EE" opacity="0.5" />
              <ellipse cx="240" cy="180" rx="175" ry="140" fill="none" stroke="#C8C2DE" strokeWidth="1.5" />
              <g transform="translate(165, 70) rotate(-8)">
                <rect width="160" height="180" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
                <rect x="20" y="22" width="60" height="8" rx="4" fill="#2563EB" />
                <rect x="20" y="42" width="120" height="6" rx="3" fill="#93C5FD" />
                <rect x="20" y="56" width="100" height="6" rx="3" fill="#BFDBFE" />
                <rect x="20" y="70" width="110" height="6" rx="3" fill="#BFDBFE" />
              </g>
              <g>
                <path d="M140 195 v95 c0 10 8 18 18 18 h164 c10 0 18-8 18-18 V215 c0-10-8-18-18-18 H240 l-16-14 H158 c-10 0-18 8-18 18z" fill="#0B2A4A" />
                <path d="M158 183 h66 l16 14 H158 c-10 0-18 8-18 18 v-14 c0-10 8-18 18-18z" fill="#122d4d" />
                <path d="M240 197 h100 c10 0 18 8 18 18 v-18z" fill="#1e3a5f" opacity="0.6" />
              </g>
              <rect x="280" y="175" width="50" height="60" rx="6" fill="#93C5FD" stroke="#BFDBFE" strokeWidth="1" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
