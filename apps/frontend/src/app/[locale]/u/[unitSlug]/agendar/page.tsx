import { getTenantId } from '@/lib/tenant';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface PageProps {
  params: Promise<{ locale: string; unitSlug: string }>;
}

export default async function AgendarPage({ params }: PageProps) {
  const { locale, unitSlug } = await params;
  const tenantId = getTenantId();

  const supabase = createClient();
  const { data: unit } = await supabase
    .from('master_booking_unit')
    .select('id, name, slug')
    .eq('id_tenant', tenantId)
    .eq('slug', unitSlug)
    .eq('is_active', true)
    .maybeSingle();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-2xl mx-auto">
          <Link
            href={`/${locale}/u/${unitSlug}`}
            className="inline-flex items-center gap-2 text-sm text-gov-blue-600 hover:text-gov-blue-700 mb-6"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden />
            Voltar para {unit?.name ?? 'Unidade'}
          </Link>
          <div className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8">
            <h1 className="text-xl font-bold text-gray-900 mb-2">Agendamento</h1>
            <p className="text-gray-600 text-sm">
              Wizard de agendamento em construção. Em breve você poderá escolher o serviço e o horário.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
