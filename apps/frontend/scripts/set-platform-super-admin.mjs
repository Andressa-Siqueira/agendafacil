/**
 * Associa um usuário JÁ EXISTENTE (Auth) ao tenant plataforma como SUPER_ADMIN.
 * Uso (na pasta apps/frontend):
 *   node scripts/set-platform-super-admin.mjs
 *   PLATFORM_ADMIN_EMAIL=admin@plataforma.com node scripts/set-platform-super-admin.mjs
 *
 * Variáveis em .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
 * Opcional: PLATFORM_ADMIN_EMAIL (e-mail do usuário que será SUPER_ADMIN da plataforma).
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function loadEnv(path) {
  if (!existsSync(path)) return;
  const content = readFileSync(path, 'utf8');
  for (const line of content.split('\n')) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  }
}

loadEnv(resolve(root, '.env.local'));
loadEnv(resolve(root, '.env'));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY em .env.local');
  process.exit(1);
}

const email = (process.env.PLATFORM_ADMIN_EMAIL || '').trim().toLowerCase();
const userIdFromEnv = (process.env.PLATFORM_ADMIN_USER_ID || '').trim();
if (!email && !userIdFromEnv) {
  console.error('Defina PLATFORM_ADMIN_EMAIL ou PLATFORM_ADMIN_USER_ID (e-mail ou UUID do usuário).');
  console.error('Ex.: PLATFORM_ADMIN_EMAIL=admin@plataforma.com node scripts/set-platform-super-admin.mjs');
  process.exit(1);
}

const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

async function main() {
  console.log('Buscando tenant plataforma (slug=platform)...');
  const { data: platformTenant, error: tenantError } = await admin
    .from('master_tenant')
    .select('id, name')
    .eq('slug', 'platform')
    .eq('is_platform', true)
    .maybeSingle();

  if (tenantError || !platformTenant) {
    console.error('Tenant plataforma não encontrado. Execute antes o SQL supabase-platform-tenant.sql');
    process.exit(1);
  }

  console.log('Buscando role SUPER_ADMIN...');
  const { data: roleRow, error: roleError } = await admin
    .from('ref_security_user_role')
    .select('id')
    .eq('code', 'SUPER_ADMIN')
    .eq('is_active', true)
    .maybeSingle();

  if (roleError || !roleRow) {
    console.error('Role SUPER_ADMIN não encontrada em ref_security_user_role.');
    process.exit(1);
  }

  let authUser;
  if (userIdFromEnv) {
    const { data, error } = await admin.auth.admin.getUserById(userIdFromEnv);
    if (error || !data?.user) {
      console.error('Usuário não encontrado no Auth com UUID:', userIdFromEnv, error?.message);
      process.exit(1);
    }
    authUser = data.user;
  } else {
    console.log('Buscando usuário no Auth por e-mail:', email);
    const { data: list } = await admin.auth.admin.listUsers({ perPage: 1000 });
    authUser = list?.users?.find((u) => u.email?.toLowerCase() === email);
    if (!authUser) {
      console.error('Usuário não encontrado no Auth com e-mail:', email);
      process.exit(1);
    }
  }

  const authUserId = authUser.id;
  const fullName = authUser.user_metadata?.full_name ?? authUser.email?.split('@')[0] ?? '';

  const { data: existing } = await admin
    .from('master_security_user')
    .select('id, id_tenant, id_user_role')
    .eq('auth_user_id', authUserId)
    .maybeSingle();

  if (existing) {
    if (existing.id_tenant === platformTenant.id && existing.id_user_role === roleRow.id) {
      console.log('Usuário já é SUPER_ADMIN da plataforma. Nada a fazer.');
      process.exit(0);
    }
    console.log('Atualizando registro existente em master_security_user para tenant plataforma...');
    const { error: updateError } = await admin
      .from('master_security_user')
      .update({
        id_tenant: platformTenant.id,
        id_user_role: roleRow.id,
        full_name: fullName || existing.full_name,
        email: authUser.email ?? existing.email,
      })
      .eq('id', existing.id);
    if (updateError) {
      console.error('Erro ao atualizar:', updateError.message);
      process.exit(1);
    }
    console.log('Pronto. Usuário', authUser.email ?? authUserId, 'agora é SUPER_ADMIN da plataforma.');
  } else {
    console.log('Inserindo em master_security_user (tenant plataforma, role SUPER_ADMIN)...');
    const { error: insertError } = await admin.from('master_security_user').insert({
      auth_user_id: authUserId,
      id_tenant: platformTenant.id,
      id_user_role: roleRow.id,
      full_name: fullName || null,
      email: authUser.email ?? email ?? null,
      is_active: true,
    });
    if (insertError) {
      console.error('Erro ao inserir:', insertError.message);
      process.exit(1);
    }
    console.log('Pronto. Usuário', authUser.email ?? authUserId, 'associado ao tenant plataforma como SUPER_ADMIN.');
  }
}

main();
