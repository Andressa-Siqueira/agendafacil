/**
 * Script one-off: convida um usuário por e-mail e insere em master_security_user ou profiles.
 * Uso: na pasta apps/frontend, com .env.local carregado:
 *   node --env-file=.env.local scripts/invite-user.mjs
 * Ou (se tiver dotenv): node -r dotenv/config scripts/invite-user.mjs dotenv_config_path=.env.local
 *
 * Variáveis em .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
 * Opcional: USE_PROFILES=true para usar tabela profiles; ID_TENANT (número) ou TENANT_ID (uuid para profiles).
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function loadEnvLocal() {
  const path = resolve(root, '.env.local');
  if (!existsSync(path)) return;
  const content = readFileSync(path, 'utf8');
  for (const line of content.split('\n')) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY em .env.local');
  process.exit(1);
}

const useProfiles = process.env.USE_PROFILES === 'true';
const idTenant = process.env.ID_TENANT != null ? Number(process.env.ID_TENANT) : 1;
const tenantId = process.env.TENANT_ID || idTenant;

const email = process.env.INVITE_EMAIL || 'andressassiqueirra@gmail.com';
const fullName = process.env.INVITE_NAME || 'Andressa';
const role = process.env.INVITE_ROLE || 'ADMIN';

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
const redirectTo = `${appUrl}/pt-BR/reset-password`;

const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

async function main() {
  console.log('Enviando convite para', email, '...');
  const { data: inviteData, error: inviteError } = await admin.auth.admin.inviteUserByEmail(
    email.trim().toLowerCase(),
    {
      data: { tenant_id: tenantId, id_tenant: idTenant, role, full_name: fullName },
      redirectTo,
    }
  );

  if (inviteError) {
    console.error('Erro no convite:', inviteError.message);
    process.exit(1);
  }

  const authUserId = inviteData?.user?.id;
  if (!authUserId) {
    console.error('Convite sem user id');
    process.exit(1);
  }

  if (useProfiles) {
    const { error: insertError } = await admin.from('profiles').insert({
      user_id: authUserId,
      tenant_id: tenantId,
      full_name: fullName,
      email: email.trim().toLowerCase(),
      role,
      status: true,
    });
    if (insertError) {
      console.error('Erro ao inserir em profiles:', insertError.message);
      process.exit(1);
    }
    console.log('Usuário inserido em profiles.');
  } else {
    const { data: roleRow, error: roleError } = await admin
      .from('ref_security_user_role')
      .select('id')
      .eq('code', role)
      .eq('is_active', true)
      .maybeSingle();
    if (roleError || !roleRow) {
      console.error('Cargo inválido ou ref_security_user_role sem linha para', role, roleError?.message);
      process.exit(1);
    }
    const { error: insertError } = await admin.from('master_security_user').insert({
      auth_user_id: authUserId,
      id_tenant: idTenant,
      id_user_role: roleRow.id,
      full_name: fullName,
      email: email.trim().toLowerCase(),
      is_active: true,
    });
    if (insertError) {
      console.error('Erro ao inserir em master_security_user:', insertError.message);
      process.exit(1);
    }
    console.log('Usuário inserido em master_security_user.');
  }

  console.log('Convite enviado. Andressa deve receber o e-mail e clicar no link para definir a senha.');
}

main();
