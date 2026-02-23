import '../globals.css';
import { Providers } from '@/components/Providers';

export default function LoginRouteLayout({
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
