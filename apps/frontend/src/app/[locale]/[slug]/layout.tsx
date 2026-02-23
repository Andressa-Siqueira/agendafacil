import '../../globals.css';
import { Providers } from '@/components/Providers';

export default function TenantLocaleRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      {children}
    </Providers>
  );
}
