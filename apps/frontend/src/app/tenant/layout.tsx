import '../globals.css';
import { Providers } from '@/components/Providers';

export default function TenantRouteLayout({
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
