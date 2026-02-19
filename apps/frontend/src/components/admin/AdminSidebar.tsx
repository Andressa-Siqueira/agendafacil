'use client';

import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  ClipboardList,
  Settings,
  Users,
} from 'lucide-react';

const items: {
  hrefSegment: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { hrefSegment: '', label: 'Dashboard', icon: LayoutDashboard },
  { hrefSegment: 'users', label: 'Usuários', icon: Users },
  { hrefSegment: 'units', label: 'Cadastro de Unidade', icon: Building2 },
  { hrefSegment: 'bookings', label: 'Acompanhamento', icon: ClipboardList },
  { hrefSegment: 'settings', label: 'Configurações', icon: Settings },
];

interface AdminSidebarProps {
  /** Base path do admin (ex: /pt-BR/admin) */
  basePath?: string;
}

export function AdminSidebar({ basePath: basePathProp }: AdminSidebarProps = {}) {
  const pathname = usePathname();
  const params = useParams();
  const locale = (params?.locale as string) ?? 'pt-BR';

  const basePath = basePathProp ?? `/${locale}/admin`;

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-56 lg:shrink-0 lg:border-r lg:border-gray-200 lg:bg-white">
      <nav className="flex flex-col gap-0.5 p-3" aria-label="Menu do painel">
        {items.map(({ hrefSegment, label, icon: Icon }) => {
          const href = hrefSegment ? `${basePath}/${hrefSegment}` : basePath;
          const isActive =
            hrefSegment === ''
              ? pathname === basePath || pathname === `${basePath}/`
              : pathname.startsWith(`${basePath}/${hrefSegment}`);
          return (
            <Link
              key={hrefSegment || 'dashboard'}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gov-blue-500 focus-visible:ring-offset-2 ${
                isActive
                  ? 'bg-gov-blue-50 text-gov-blue-700'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
