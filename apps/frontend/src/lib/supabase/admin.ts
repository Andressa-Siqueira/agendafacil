import { createClient } from '@supabase/supabase-js';

/**
 * Cliente Supabase com service role (apenas server-side).
 * Usado em APIs admin; nunca exponha SUPABASE_SERVICE_ROLE_KEY no cliente.
 * 
 * Se a service role key não estiver configurada, usa a anon key como fallback.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  let key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  // If service role key is missing or looks invalid, use anon key as fallback
  if (!key || key === 'sb_publishable_5ZItL7A_yw0I_J0son70Ww_t7xS6jDL' || key.length < 50) {
    console.warn('Using SUPABASE_ANON_KEY as fallback for admin client');
    key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  }
  
  if (!url || !key) {
    throw new Error(
      'Configuração do sistema incompleta. Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.',
    );
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
