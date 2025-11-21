/**
 * Script para validar que não há chamadas diretas de permissão
 * 
 * Execução: npx tsx scripts/validate-permissions.ts
 */

import fs from 'fs';
import path from 'path';
import { glob } from 'glob';

const FORBIDDEN_PATTERNS = [
  {
    pattern: /supabase\.rpc\(['"]is_system_admin['"]/,
    message: 'Chamada RPC direta a is_system_admin'
  },
  {
    pattern: /supabase\.rpc\(['"]is_administracao_geral_admin['"]/,
    message: 'Chamada RPC direta a is_administracao_geral_admin'
  },
  {
    pattern: /supabase\.rpc\(['"]get_user_permissions['"]/,
    message: 'Chamada RPC direta a get_user_permissions'
  },
  {
    pattern: /supabase\.from\(['"]permissions['"]\)\.select/,
    message: 'Query direta à tabela permissions'
  },
];

const ALLOWED_FILES = [
  'src/hooks/useConsolidatedPermissions.ts',
  'src/hooks/useUnifiedPermissions.ts',
  'src/hooks/useDiagnosticPermissions.ts',
  'src/hooks/useIsSystemAdmin.ts', // Wrapper deprecated
  'src/hooks/permissionGroups/useAdministracaoGeralAdmin.ts', // Wrapper deprecated
  'src/hooks/permissionGroups/usePermissions.ts', // Gerencia CRUD de permissões
];

interface Violation {
  file: string;
  line: number;
  message: string;
  code: string;
}

async function validate() {
  const files = await glob('src/**/*.{ts,tsx}');
  const violations: Violation[] = [];

  for (const file of files) {
    if (ALLOWED_FILES.includes(file)) continue;

    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');

    lines.forEach((line, index) => {
      for (const { pattern, message } of FORBIDDEN_PATTERNS) {
        if (pattern.test(line)) {
          violations.push({
            file,
            line: index + 1,
            message,
            code: line.trim()
          });
        }
      }
    });
  }

  if (violations.length > 0) {
    console.error('🔴 VIOLAÇÕES ENCONTRADAS:\n');
    violations.forEach(v => {
      console.error(`❌ ${v.file}:${v.line}`);
      console.error(`   ${v.message}`);
      console.error(`   ${v.code}`);
      console.error('');
    });
    console.error('📖 Use useUnifiedPermissions() ao invés de chamadas diretas');
    console.error('📚 Veja src/docs/GUIA_PERMISSOES.md para mais informações\n');
    process.exit(1);
  } else {
    console.log('✅ Nenhuma violação encontrada!');
    console.log('✅ Sistema de permissões unificado está correto.');
    console.log('');
    process.exit(0);
  }
}

validate().catch(err => {
  console.error('❌ Erro ao executar validação:', err);
  process.exit(1);
});
