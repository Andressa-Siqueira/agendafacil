import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getCurrentSecurityProfile } from '@/lib/admin-auth';

/**
 * PATCH /api/admin/users/[userId]
 * Atualiza full_name, role, phone, cpf, is_active (não altera email).
 * Apenas ADMIN/SUPER_ADMIN; mesmo tenant.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const result = await getCurrentSecurityProfile();
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  const { profile } = result;
  const role = profile.role;
  if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
    return NextResponse.json({ error: 'Sem permissão para editar' }, { status: 403 });
  }

  const { userId } = await params;
  const admin = createAdminClient();

  if (profile.fromProfiles) {
    const { data: target, error: fetchError } = await admin
      .from('profiles')
      .select('user_id, tenant_id')
      .eq('user_id', userId)
      .single();

    if (fetchError || !target || target.tenant_id !== profile.id_tenant) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    let body: {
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

    const updates: Record<string, unknown> = {};
    if (body.full_name !== undefined) updates.full_name = body.full_name;
    if (body.cpf !== undefined) updates.cpf = body.cpf;
    if (body.phone !== undefined) updates.phone = body.phone;
    if (body.status !== undefined) updates.status = body.status;
    if (body.role !== undefined) updates.role = body.role;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ message: 'Nada a atualizar' });
    }

    const { error } = await admin.from('profiles').update(updates).eq('user_id', userId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ message: 'Atualizado' });
  }

  const id = Number(userId);
  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }

  const { data: target, error: fetchError } = await admin
    .from('master_security_user')
    .select('id, id_tenant')
    .eq('id', id)
    .single();

  if (fetchError || !target || target.id_tenant !== profile.id_tenant) {
    return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
  }

  let body: {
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

  const updates: Record<string, unknown> = {};
  if (body.full_name !== undefined) updates.full_name = body.full_name;
  if (body.cpf !== undefined) updates.cpf = body.cpf;
  if (body.phone !== undefined) updates.phone = body.phone;
  if (body.status !== undefined) updates.is_active = body.status;

  if (body.role !== undefined) {
    const { data: roleRow, error: roleError } = await admin
      .from('ref_security_user_role')
      .select('id')
      .eq('code', body.role)
      .eq('is_active', true)
      .maybeSingle();
    if (roleError || !roleRow) {
      return NextResponse.json({ error: `Cargo inválido: ${body.role}` }, { status: 400 });
    }
    updates.id_user_role = roleRow.id;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ message: 'Nada a atualizar' });
  }

  updates.updated_at = new Date().toISOString();

  const { error } = await admin
    .from('master_security_user')
    .update(updates)
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ message: 'Atualizado' });
}

/**
 * DELETE /api/admin/users/[userId]
 * Apenas SUPER_ADMIN. Remove de master_security_user e auth.users.
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const result = await getCurrentSecurityProfile();
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  const { profile } = result;
  if (profile.role !== 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Apenas Super Admin pode excluir usuários' },
      { status: 403 }
    );
  }

  const { userId } = await params;
  const admin = createAdminClient();

  if (profile.fromProfiles) {
    const { data: target, error: fetchError } = await admin
      .from('profiles')
      .select('user_id, tenant_id')
      .eq('user_id', userId)
      .single();

    if (fetchError || !target || target.tenant_id !== profile.id_tenant) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    const { error: deleteError } = await admin.from('profiles').delete().eq('user_id', userId);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    await admin.auth.admin.deleteUser(userId);
    return NextResponse.json({ message: 'Usuário excluído' });
  }

  const id = Number(userId);
  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }

  const { data: target, error: fetchError } = await admin
    .from('master_security_user')
    .select('id, id_tenant, auth_user_id')
    .eq('id', id)
    .single();

  if (fetchError || !target || target.id_tenant !== profile.id_tenant) {
    return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
  }

  const { error: deleteError } = await admin
    .from('master_security_user')
    .delete()
    .eq('id', id);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  if (target.auth_user_id) {
    await admin.auth.admin.deleteUser(target.auth_user_id);
  }
  return NextResponse.json({ message: 'Usuário excluído' });
}
