/**
 * Cria usuário no Auth (e-mail + senha) e insere em master_security_user ou profiles.
 * Uso (na pasta apps/frontend):
 *   pnpm run create-user
 *   node --env-file=.env.local scripts/create-user-with-password.mjs
 *   node scripts/create-user-with-password.mjs  (carrega .env.local automaticamente)
 *
 * Variáveis em .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
 * Opcional: USE_PROFILES=true; ID_TENANT; CREATE_EMAIL, CREATE_NAME, CREATE_PASSWORD, CREATE_ROLE.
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

const useProfiles = process.env.USE_PROFILES === 'true';
const idTenant = process.env.ID_TENANT != null ? Number(process.env.ID_TENANT) : 1;
const tenantId = process.env.TENANT_ID || idTenant;

const email = (process.env.CREATE_EMAIL || 'andressa.vercosa@sasi.com.br').trim().toLowerCase();
const fullName = process.env.CREATE_NAME || 'Andressa';
const password = process.env.CREATE_PASSWORD || '30112020';
const role = process.env.CREATE_ROLE || 'SUPER_ADMIN';

const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

async function main() {
  console.log('Criando usuário no Auth:', email, '...');
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, tenant_id: tenantId, id_tenant: idTenant, role },
  });

  if (authError) {
    console.error('Erro ao criar no Auth:', authError.message);
    process.exit(1);
  }

  const authUserId = authData?.user?.id;
  if (!authUserId) {
    console.error('Resposta do Auth sem user id');
    process.exit(1);
  }

  if (useProfiles) {
    const { error: insertError } = await admin.from('profiles').insert({
      user_id: authUserId,
      tenant_id: tenantId,
      full_name: fullName,
      email,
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
      email,
      is_active: true,
    });
    if (insertError) {
      console.error('Erro ao inserir em master_security_user:', insertError.message);
      process.exit(1);
    }
    console.log('Usuário inserido em master_security_user com cargo', role);
  }

  console.log('Pronto. Login:', email, '| Senha:', password);
}

main();
