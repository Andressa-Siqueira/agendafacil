-- RLS para master_security_user: usuário autenticado só vê a própria linha.
-- Execute no Supabase: SQL Editor ou migration.

-- 1) Habilitar RLS na tabela (se ainda não estiver)
ALTER TABLE public.master_security_user ENABLE ROW LEVEL SECURITY;

-- 2) Remover policy antiga com mesmo nome, se existir (evita erro ao reexecutar)
DROP POLICY IF EXISTS "Users can read own row" ON public.master_security_user;

-- 3) Policy SELECT: apenas a linha onde auth.uid() = auth_user_id
CREATE POLICY "Users can read own row"
  ON public.master_security_user
  FOR SELECT
  USING (auth.uid() = auth_user_id);

-- Opcional: policies para INSERT/UPDATE/DELETE (ajustar conforme regras de negócio)
-- Exemplo: só o próprio usuário pode atualizar seus dados não sensíveis
-- CREATE POLICY "Users can update own row" ON public.master_security_user
--   FOR UPDATE USING (auth.uid() = auth_user_id);
