-- OPÇÃO 1: Remover temporariamente políticas problemáticas que causam recursão
-- Essas políticas fazem JOINs com paees, causando loop infinito com as RLS de paees

DROP POLICY IF EXISTS "CLAI e Admins podem gerenciar PEIs do grupo" ON peis;
DROP POLICY IF EXISTS "CLAI e Admins podem ver PEIs do grupo" ON peis;

-- NOTA: Admin Global ainda tem acesso via política "Admin Global tem acesso total a peis"
-- Esta é uma mudança temporária para confirmar que essas políticas são a causa do erro HTTP 500