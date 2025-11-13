#!/usr/bin/env node

/**
 * Script de Auditoria de Padrões do Projeto
 * 
 * Verifica conformidade com os padrões definidos em:
 * src/docs/PADROES_DESENVOLVIMENTO.md
 * 
 * Execução:
 * npx tsx scripts/audit-permissions.ts
 * 
 * ou adicionar em package.json:
 * "scripts": {
 *   "audit": "tsx scripts/audit-permissions.ts"
 * }
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

interface AuditIssue {
  file: string;
  line: number;
  type: 'permission' | 'confirmation' | 'styling' | 'hardcoded';
  severity: 'error' | 'warning';
  message: string;
  suggestion: string;
}

const issues: AuditIssue[] = [];

// Padrões a procurar
const PATTERNS = {
  // ❌ Uso incorreto de useUserPermissions
  wrongPermissionHook: /useUserPermissions\(\)/g,
  
  // ❌ Verificações hardcoded de admin
  hardcodedAdmin: /(email\s*===?\s*['"`]admin|localStorage\.getItem\(['"`]isAdmin|sessionStorage\.getItem\(['"`]isAdmin)/gi,
  
  // ❌ Cores diretas ao invés de tokens semânticos
  directColors: /className=["`][^"`]*(bg-(white|black|gray|red|blue|green|yellow)-\d{2,3}|text-(white|black|gray|red|blue|green|yellow)-\d{2,3})[^"`]*["`]/g,
  
  // ✅ Ações destrutivas (para verificar se tem dialog)
  deleteActions: /(onClick|onPress)\s*=\s*\{[^}]*(delete|remove|destroy)/gi,
  
  // ✅ Verificar se ConfirmActionDialog está importado
  confirmDialogImport: /import.*ConfirmActionDialog.*from/,
};

// Arquivos/pastas a ignorar
const IGNORE_PATTERNS = [
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  'coverage',
  'scripts', // Não auditar os próprios scripts
  'supabase/migrations', // Migrations são SQL
  '.tsx.map',
  '.js.map',
  'audit-permissions.ts' // Não auditar a si mesmo
];

/**
 * Verifica se um caminho deve ser ignorado
 */
function shouldIgnore(path: string): boolean {
  return IGNORE_PATTERNS.some(pattern => path.includes(pattern));
}

/**
 * Recursivamente encontra todos arquivos .tsx e .ts
 */
function findSourceFiles(dir: string): string[] {
  const files: string[] = [];
  
  try {
    const entries = readdirSync(dir);
    
    for (const entry of entries) {
      const fullPath = join(dir, entry);
      
      if (shouldIgnore(fullPath)) continue;
      
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        files.push(...findSourceFiles(fullPath));
      } else if (entry.endsWith('.tsx') || entry.endsWith('.ts')) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    // Ignorar erros de leitura de diretório
  }
  
  return files;
}

/**
 * Analisa um arquivo e reporta problemas
 */
function analyzeFile(filePath: string) {
  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  
  // Verificar uso incorreto de useUserPermissions
  if (PATTERNS.wrongPermissionHook.test(content)) {
    // Verificar se não está importando useUnifiedPermissions
    if (!content.includes('useUnifiedPermissions')) {
      const match = content.match(/useUserPermissions/);
      if (match) {
        const lineNumber = content.substring(0, content.indexOf(match[0])).split('\n').length;
        issues.push({
          file: filePath,
          line: lineNumber,
          type: 'permission',
          severity: 'error',
          message: 'Usando useUserPermissions ao invés de useUnifiedPermissions',
          suggestion: 'Trocar por: import { useUnifiedPermissions } from "@/hooks/useUnifiedPermissions"'
        });
      }
    }
  }
  
  // Verificar verificações hardcoded de admin
  let match;
  const hardcodedRegex = new RegExp(PATTERNS.hardcodedAdmin);
  while ((match = hardcodedRegex.exec(content)) !== null) {
    const lineNumber = content.substring(0, match.index).split('\n').length;
    issues.push({
      file: filePath,
      line: lineNumber,
      type: 'hardcoded',
      severity: 'error',
      message: 'Verificação hardcoded de admin detectada (VULNERABILIDADE DE SEGURANÇA)',
      suggestion: 'Use useUnifiedPermissions() com verificação pelo banco de dados'
    });
  }
  
  // Verificar cores diretas
  const colorRegex = new RegExp(PATTERNS.directColors);
  while ((match = colorRegex.exec(content)) !== null) {
    const lineNumber = content.substring(0, match.index).split('\n').length;
    issues.push({
      file: filePath,
      line: lineNumber,
      type: 'styling',
      severity: 'warning',
      message: 'Usando cores diretas ao invés de tokens semânticos',
      suggestion: 'Use tokens como: bg-background, text-foreground, bg-primary, etc.'
    });
  }
  
  // Verificar ações destrutivas sem confirmação
  const deleteRegex = new RegExp(PATTERNS.deleteActions);
  const hasConfirmDialog = PATTERNS.confirmDialogImport.test(content);
  
  if (deleteRegex.test(content) && !hasConfirmDialog) {
    // Verificar se há algum dialog de confirmação alternativo
    const hasAlertDialog = content.includes('AlertDialog');
    const hasConfirmDelete = content.includes('ConfirmDelete');
    
    if (!hasAlertDialog && !hasConfirmDelete) {
      issues.push({
        file: filePath,
        line: 0,
        type: 'confirmation',
        severity: 'error',
        message: 'Ação destrutiva sem dialog de confirmação',
        suggestion: 'Adicionar <ConfirmActionDialog /> antes da ação'
      });
    }
  }
}

/**
 * Gera relatório em formato console
 */
function generateReport() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║     🔍 RELATÓRIO DE AUDITORIA DE PADRÕES DO PROJETO       ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  
  if (issues.length === 0) {
    console.log('✅ \x1b[32mNenhum problema encontrado! Código está em conformidade.\x1b[0m\n');
    return;
  }
  
  // Agrupar por tipo
  const byType = {
    permission: issues.filter(i => i.type === 'permission'),
    confirmation: issues.filter(i => i.type === 'confirmation'),
    styling: issues.filter(i => i.type === 'styling'),
    hardcoded: issues.filter(i => i.type === 'hardcoded'),
  };
  
  // Contar por severidade
  const errors = issues.filter(i => i.severity === 'error').length;
  const warnings = issues.filter(i => i.severity === 'warning').length;
  
  console.log(`📊 Total de problemas: ${issues.length}`);
  console.log(`   ❌ Erros: \x1b[31m${errors}\x1b[0m`);
  console.log(`   ⚠️  Avisos: \x1b[33m${warnings}\x1b[0m\n`);
  
  // Mostrar problemas por categoria
  if (byType.hardcoded.length > 0) {
    console.log('🚨 \x1b[31mVULNERABILIDADES DE SEGURANÇA (CRÍTICO)\x1b[0m');
    console.log('─'.repeat(60));
    byType.hardcoded.forEach(issue => printIssue(issue));
    console.log('');
  }
  
  if (byType.permission.length > 0) {
    console.log('🔐 PROBLEMAS DE PERMISSÕES');
    console.log('─'.repeat(60));
    byType.permission.forEach(issue => printIssue(issue));
    console.log('');
  }
  
  if (byType.confirmation.length > 0) {
    console.log('⚠️  AÇÕES SEM CONFIRMAÇÃO');
    console.log('─'.repeat(60));
    byType.confirmation.forEach(issue => printIssue(issue));
    console.log('');
  }
  
  if (byType.styling.length > 0) {
    console.log('🎨 PROBLEMAS DE ESTILIZAÇÃO');
    console.log('─'.repeat(60));
    byType.styling.forEach(issue => printIssue(issue));
    console.log('');
  }
  
  console.log('═'.repeat(60));
  console.log('\n📖 Para mais detalhes sobre os padrões, consulte:');
  console.log('   src/docs/PADROES_DESENVOLVIMENTO.md\n');
  
  // Exit code baseado em erros
  process.exit(errors > 0 ? 1 : 0);
}

/**
 * Imprime um problema individual
 */
function printIssue(issue: AuditIssue) {
  const icon = issue.severity === 'error' ? '❌' : '⚠️';
  const color = issue.severity === 'error' ? '\x1b[31m' : '\x1b[33m';
  const reset = '\x1b[0m';
  
  console.log(`${icon} ${color}${issue.file}${reset}${issue.line > 0 ? `:${issue.line}` : ''}`);
  console.log(`   ${issue.message}`);
  console.log(`   💡 ${issue.suggestion}`);
  console.log('');
}

/**
 * Main
 */
function main() {
  console.log('🔍 Iniciando auditoria de código...\n');
  
  // Encontrar todos arquivos fonte
  const sourceFiles = findSourceFiles('src');
  console.log(`📁 Encontrados ${sourceFiles.length} arquivos para análise\n`);
  
  // Analisar cada arquivo
  sourceFiles.forEach(analyzeFile);
  
  // Gerar relatório
  generateReport();
}

// Executar
main();
