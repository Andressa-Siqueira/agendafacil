import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getTenantId } from '@/lib/tenant';
import { createClient } from '@/lib/supabase/server';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';

interface PageProps {
  params: Promise<{ locale: string; unitSlug: string }>;
}

interface ServiceRow {
  id_booking_service: number;
  master_booking_service_translation: { name: string }[] | { name: string } | null;
}

export default async function PublicUnitPage({ params }: PageProps) {
  const { locale, unitSlug } = await params;
  const tenantId = getTenantId();

  const supabase = createClient();

  const { data: unit, error: unitError } = await supabase
    .from('master_booking_unit')
    .select('id, name, slug, address')
    .eq('id_tenant', tenantId)
    .eq('slug', unitSlug)
    .eq('is_active', true)
    .maybeSingle();

  if (unitError || !unit) notFound();

  let serviceList: ServiceRow[] = [];
  const { data: unitServices } = await supabase
    .from('rel_booking_unit_service')
    .select('id_booking_service, master_booking_service_translation(name)')
    .eq('id_unit', unit.id);
  if (unitServices) serviceList = unitServices as unknown as ServiceRow[];

  const servicesWithName = serviceList.map((row) => {
    const t = row.master_booking_service_translation;
    const arr = Array.isArray(t) ? t : t ? [t] : [];
    const first = arr[0] as { name?: string } | undefined;
    const name = first?.name ?? `Serviço #${row.id_booking_service}`;
    return { id: row.id_booking_service, name };
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-gov-blue-100 text-gov-blue-600 border border-gov-blue-200">
                <MapPin className="h-6 w-6" aria-hidden />
              </span>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{unit.name}</h1>
                {unit.address && (
                  <p className="text-sm text-gray-500 mt-0.5">{unit.address}</p>
                )}
              </div>
            </div>

            <h2 className="text-sm font-semibold text-gray-700 mb-3">Serviços disponíveis</h2>
            {servicesWithName.length === 0 ? (
              <p className="text-sm text-gray-500">Nenhum serviço cadastrado para esta unidade.</p>
            ) : (
              <ul className="space-y-2 mb-8">
                {servicesWithName.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  >
                    <span className="text-gray-900">{s.name}</span>
                  </li>
                ))}
              </ul>
            )}

            <Link
              href={`/${locale}/u/${unitSlug}/agendar`}
              className="inline-flex items-center gap-2 bg-gov-blue-600 text-white px-4 py-2.5 rounded-lg font-medium text-sm hover:bg-gov-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gov-blue-500 focus-visible:ring-offset-2"
            >
              <Calendar className="w-4 h-4" aria-hidden />
              Agendar
              <ArrowRight className="w-4 h-4" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
