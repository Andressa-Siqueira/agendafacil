import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getCurrentSecurityProfile } from '@/lib/admin-auth';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
const REDIRECT_TO = `${APP_URL}/reset-password`;

/**
 * GET /api/admin/users
 * Lista usuários do tenant com join em ref_security_user_role.
 * Query: page, pageSize, search (nome/email com ilike).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get('pageSize')) || 10));
  const search = (searchParams.get('search') ?? searchParams.get('query') ?? '').trim();
  const statusFilter = searchParams.get('status');

  try {
    const admin = createAdminClient();

    // Try to get platform tenant first, then fall back to first tenant
    let tenantData: { id: number } | null = null;
    
    const platformResult = await admin
      .from('master_tenant')
      .select('id')
      .eq('is_platform', true)
      .limit(1)
      .maybeSingle();
    
    if (platformResult.data) {
      tenantData = platformResult.data;
    } else {
      const firstResult = await admin
        .from('master_tenant')
        .select('id')
        .order('id', { ascending: true })
        .limit(1)
        .maybeSingle();
      tenantData = firstResult.data;
    }
    
    const idTenant = tenantData?.id;

    if (!idTenant) {
      return NextResponse.json(
        { error: 'Nenhum tenant encontrado', items: [], total: 0, page: 1, pageSize },
        { status: 500 }
      );
    }

    // Try master_security_user table first
    let query = admin
      .from('master_security_user')
      .select(
        'id, auth_user_id, full_name, email, phone, cpf, is_active, created_at, first_access_at, last_access_at, ref_security_user_role(code)',
        { count: 'exact' }
      )
      .eq('id_tenant', idTenant)
      .order('created_at', { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    if (statusFilter === 'active') {
      query = query.eq('is_active', true);
    } else if (statusFilter === 'inactive') {
      query = query.eq('is_active', false);
    }

    const { data: rows, error, count } = await query;

    if (error) {
      console.log('master_security_user error:', error.message);
      // Table might not exist, try profiles
    }

    if (rows && rows.length > 0) {
      const total = count ?? 0;
      const items = (rows ?? []).map((r) => {
        const roleRow = r.ref_security_user_role as { code?: string } | null;
        return {
          id: r.id,
          user_id: String(r.id),
          auth_user_id: r.auth_user_id,
          full_name: r.full_name,
          email: r.email,
          phone: r.phone,
          cpf: r.cpf,
          role: roleRow?.code ?? 'VIEWER',
          status: r.is_active ?? true,
          created_at: r.created_at,
          first_access_at: r.first_access_at,
          last_access_at: r.last_access_at,
          last_sign_in_at: null,
        };
      });
      return NextResponse.json({ items, page, pageSize, total });
    }

    // Try profiles table
    let profilesQuery = admin
      .from('profiles')
      .select('user_id, tenant_id, full_name, email, cpf, phone, role, status, created_at', {
        count: 'exact',
      })
      .eq('tenant_id', idTenant)
      .order('created_at', { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (search) {
      profilesQuery = profilesQuery.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    if (statusFilter === 'active') {
      profilesQuery = profilesQuery.eq('status', true);
    } else if (statusFilter === 'inactive') {
      profilesQuery = profilesQuery.eq('status', false);
    }

    const { data: profilesRows, error: profilesError, count: profilesCount } = await profilesQuery;

    if (profilesError) {
      console.log('profiles error:', profilesError.message);
    }

    if (profilesRows && profilesRows.length > 0) {
      const total = profilesCount ?? 0;
      const items = profilesRows.map((r) => ({
        id: r.user_id,
        user_id: r.user_id,
        full_name: r.full_name,
        email: r.email,
        phone: r.phone,
        cpf: r.cpf,
        role: r.role ?? 'VIEWER',
        status: r.status ?? true,
        created_at: r.created_at,
        first_access_at: null,
        last_access_at: null,
        last_sign_in_at: null,
      }));
      return NextResponse.json({ items, page, pageSize, total });
    }

    // No users found
    return NextResponse.json({ items: [], page, pageSize, total: 0 });

  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar usuários', items: [], total: 0, page: 1, pageSize: 10 },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/users
 * Cria usuário: invite por e-mail (Supabase Auth) + insert em master_security_user.
 * Body: full_name, email, role, phone?, cpf?, is_active?
 */
export async function POST(request: NextRequest) {
  const result = await getCurrentSecurityProfile();
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  const { profile } = result;
  const role = profile.role;
  if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Sem permissão para criar usuários' },
      { status: 403 }
    );
  }

  let body: {
    email: string;
    full_name?: string;
    cpf?: string;
    phone?: string;
    role?: string;
    status?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body inválido' }, { status: 400 });
  }
  const { email, full_name, cpf, phone } = body;
  const userRole = (body.role as string) || 'VIEWER';
  const isActive = body.status !== false;

  if (!email || typeof email !== 'string') {
    return NextResponse.json({ error: 'E-mail é obrigatório' }, { status: 400 });
  }

  try {
    const admin = createAdminClient();

    const { data: inviteData, error: inviteError } = await admin.auth.admin.inviteUserByEmail(
      email.trim().toLowerCase(),
      {
        data: {
          tenant_id: profile.id_tenant,
          id_tenant: profile.id_tenant,
          role: userRole,
          full_name: full_name ?? '',
        },
        redirectTo: REDIRECT_TO,
      }
    );

    if (inviteError) {
      return NextResponse.json({ error: inviteError.message }, { status: 400 });
    }
    const newAuthUserId = inviteData?.user?.id;
    if (!newAuthUserId) {
      return NextResponse.json({ error: 'Falha ao criar usuário' }, { status: 500 });
    }

    if (profile.fromProfiles) {
      const { error: insertError } = await admin.from('profiles').insert({
        user_id: newAuthUserId,
        tenant_id: profile.id_tenant,
        full_name: full_name?.trim() ?? null,
        email: email.trim().toLowerCase(),
        cpf: cpf?.trim() || null,
        phone: phone?.trim() || null,
        role: userRole,
        status: isActive,
      });

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    } else {
      const { data: roleRow, error: roleError } = await admin
        .from('ref_security_user_role')
        .select('id')
        .eq('code', userRole)
        .eq('is_active', true)
        .maybeSingle();

      if (roleError || !roleRow) {
        return NextResponse.json(
          { error: `Cargo inválido: ${userRole}` },
          { status: 400 }
        );
      }

      const { error: insertError } = await admin.from('master_security_user').insert({
        auth_user_id: newAuthUserId,
        id_tenant: profile.id_tenant,
        id_user_role: roleRow.id,
        full_name: full_name?.trim() ?? null,
        email: email.trim().toLowerCase(),
        cpf: cpf?.trim() || null,
        phone: phone?.trim() || null,
        is_active: isActive,
      });

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    }

    return NextResponse.json({
      user_id: newAuthUserId,
      email: email.trim().toLowerCase(),
      message: 'Convite enviado por e-mail',
    });
  } catch {
    return NextResponse.json(
      { error: 'Erro ao enviar convite' },
      { status: 500 }
    );
  }
}
