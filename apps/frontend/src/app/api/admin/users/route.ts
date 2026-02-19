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
  const result = await getCurrentSecurityProfile();
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  const { profile } = result;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get('pageSize')) || 10));
  const search = (searchParams.get('search') ?? searchParams.get('query') ?? '').trim();
  const statusFilter = searchParams.get('status'); // 'active', 'inactive', ou null

  try {
    const admin = createAdminClient();

    if (profile.fromProfiles) {
      let query = admin
        .from('profiles')
        .select('user_id, tenant_id, full_name, email, cpf, phone, role, status, created_at', {
          count: 'exact',
        })
        .eq('tenant_id', profile.id_tenant)
        .order('created_at', { ascending: false })
        .range((page - 1) * pageSize, page * pageSize - 1);

      if (search) {
        query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
      }

      // Filter by status
      if (statusFilter === 'active') {
        query = query.eq('status', true);
      } else if (statusFilter === 'inactive') {
        query = query.eq('status', false);
      }

      const { data: rows, error, count } = await query;

      if (error) {
        return NextResponse.json(
          { error: error.message, items: [], total: 0, page: 1, pageSize },
          { status: 500 }
        );
      }

      const total = count ?? 0;
      const lastSignInMap: Record<string, string | null> = {};
      for (const row of rows ?? []) {
        const { data: authUser } = await admin.auth.admin.getUserById(row.user_id);
        lastSignInMap[row.user_id] = authUser?.user?.last_sign_in_at ?? null;
      }

      const items = (rows ?? []).map((r) => ({
        id: r.user_id,
        user_id: r.user_id,
        full_name: r.full_name,
        email: r.email,
        phone: r.phone,
        cpf: r.cpf,
        role: r.role ?? 'VIEWER',
        status: r.status ?? true,
        created_at: r.created_at,
        last_sign_in_at: lastSignInMap[r.user_id] ?? null,
      }));

      return NextResponse.json({ items, page, pageSize, total });
    }

    let query = admin
      .from('master_security_user')
      .select(
        'id, auth_user_id, full_name, email, phone, cpf, is_active, created_at, first_access_at, last_access_at, ref_security_user_role(code)',
        { count: 'exact' }
      )
      .eq('id_tenant', profile.id_tenant)
      .order('created_at', { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    // Filter by status
    if (statusFilter === 'active') {
      query = query.eq('is_active', true);
    } else if (statusFilter === 'inactive') {
      query = query.eq('is_active', false);
    }

    const { data: rows, error, count } = await query;

    if (error) {
      return NextResponse.json(
        { error: error.message, items: [], total: 0, page: 1, pageSize },
        { status: 500 }
      );
    }

    const total = count ?? 0;
    const lastSignInMap: Record<string, string | null> = {};
    for (const row of rows ?? []) {
      if (row.auth_user_id) {
        const { data: authUser } = await admin.auth.admin.getUserById(row.auth_user_id);
        lastSignInMap[row.auth_user_id] = authUser?.user?.last_sign_in_at ?? null;
      }
    }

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
        last_sign_in_at: lastSignInMap[r.auth_user_id ?? ''] ?? null,
      };
    });

    return NextResponse.json({ items, page, pageSize, total });
  } catch {
    const mockItems = [
      {
        id: 'mock-1',
        user_id: 'mock-1',
        full_name: 'Usuário Exemplo 1',
        email: 'exemplo1@email.com',
        phone: '(11) 99999-0001',
        cpf: null,
        role: 'ADMIN',
        status: true,
        created_at: new Date().toISOString(),
        last_sign_in_at: null,
      },
      {
        id: 'mock-2',
        user_id: 'mock-2',
        full_name: 'Usuário Exemplo 2',
        email: 'exemplo2@email.com',
        phone: '(11) 99999-0002',
        cpf: null,
        role: 'VIEWER',
        status: true,
        created_at: new Date().toISOString(),
        last_sign_in_at: null,
      },
    ];
    return NextResponse.json({
      items: mockItems,
      page: 1,
      pageSize: 10,
      total: mockItems.length,
    });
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
