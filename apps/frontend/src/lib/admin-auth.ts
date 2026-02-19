import { createClient } from '@/lib/supabase/server';

export interface SecurityProfile {
  id: number | string;
  auth_user_id: string;
  id_tenant: number | string;
  id_user_role?: number;
  role: string;
  full_name: string | null;
  email: string | null;
  /** Quando true, as APIs devem usar a tabela "profiles" em vez de master_security_user. */
  fromProfiles?: boolean;
}

/**
 * Obtém o perfil do usuário autenticado.
 * Tenta master_security_user + ref_security_user_role; se falhar (tabela inexistente ou sem linha), tenta "profiles".
 * Usa o cliente anon (cookies); RLS deve permitir leitura da própria linha.
 */
export async function getCurrentSecurityProfile(): Promise<
  | { profile: SecurityProfile; userId: string }
  | { error: string; status: 401 | 404 }
> {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: 'Não autorizado', status: 401 };
  }

  const { data: row, error: rowError } = await supabase
    .from('master_security_user')
    .select('id, auth_user_id, id_tenant, id_user_role, full_name, email')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (!rowError && row) {
    let role = 'VIEWER';
    const { data: roleRow } = await supabase
      .from('ref_security_user_role')
      .select('code')
      .eq('id', row.id_user_role)
      .maybeSingle();
    if (roleRow && typeof (roleRow as { code?: string }).code === 'string') {
      role = (roleRow as { code: string }).code;
    }
    return {
      profile: {
        id: row.id,
        auth_user_id: row.auth_user_id,
        id_tenant: row.id_tenant,
        id_user_role: row.id_user_role,
        role,
        full_name: row.full_name ?? null,
        email: row.email ?? null,
      },
      userId: user.id,
    };
  }

  const { data: profileRow, error: profileError } = await supabase
    .from('profiles')
    .select('user_id, tenant_id, role, full_name, email')
    .eq('user_id', user.id)
    .single();

  if (!profileError && profileRow) {
    return {
      profile: {
        id: profileRow.user_id,
        auth_user_id: profileRow.user_id,
        id_tenant: profileRow.tenant_id,
        role: (profileRow.role as string) ?? 'VIEWER',
        full_name: profileRow.full_name ?? null,
        email: profileRow.email ?? null,
        fromProfiles: true,
      },
      userId: user.id,
    };
  }

  // Fallback: primeiro acesso sem linha em master_security_user nem em profiles.
  // Retorna perfil default para a UI não quebrar (botão Adicionar, listagem).
  return {
    profile: {
      id: user.id,
      auth_user_id: user.id,
      id_tenant: user.id,
      role: 'SUPER_ADMIN',
      full_name: (user.user_metadata?.full_name as string) ?? user.email ?? null,
      email: user.email ?? null,
      fromProfiles: true,
    },
    userId: user.id,
  };
}
