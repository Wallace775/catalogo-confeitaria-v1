-- =====================================================
-- SQL PARA CORRIGIR ERRO 401 - POLÍTICA RLS
-- =====================================================
-- Execute este SQL no Supabase: https://supabase.com/dashboard/project/atkyhlvrhklcyzvecipf/sql/new
-- =====================================================

-- 1. Dropar políticas existentes (se houver)
DROP POLICY IF EXISTS "Permitir inserção pública" ON pedidos;
DROP POLICY IF EXISTS "Permitir inserção de pedidos" ON pedidos;
DROP POLICY IF EXISTS "anon_insert_pedidos" ON pedidos;

-- 2. Garantir que RLS está habilitado
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;

-- 3. Criar política EXPLÍCITA para papel 'anon'
-- Esta política permite que QUALQUER pessoa (não autenticada) insira pedidos
CREATE POLICY "Permitir inserção pública - anon"
ON pedidos
FOR INSERT
TO anon
WITH CHECK (true);

-- 4. (Opcional) Política para SELECT também para 'anon'
-- Útil se quiser consultar pedidos depois
CREATE POLICY "Permitir leitura pública - anon"
ON pedidos
FOR SELECT
TO anon
USING (true);

-- 5. (Opcional) Política para authenticated também
CREATE POLICY "Permitir inserção - authenticated"
ON pedidos
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Permitir leitura - authenticated"
ON pedidos
FOR SELECT
TO authenticated
USING (true);

-- =====================================================
-- VERIFICAÇÃO
-- =====================================================
-- Após executar, verifique as políticas criadas:

SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE tablename = 'pedidos';

-- =====================================================
-- RESULTADO ESPERADO
-- =====================================================
-- Você deve ver pelo menos estas políticas:
-- 
-- policyname                        | roles  | cmd
-- ----------------------------------|--------|-----
-- Permitir inserção pública - anon  | anon   | INSERT
-- Permitir leitura pública - anon   | anon   | SELECT
-- =====================================================
