/**
 * Sistema de logging estruturado para debug
 * Logs aparecem apenas em desenvolvimento
 */

const isDev = import.meta.env.DEV;

export const debugLogger = {
  /**
   * Logs de autenticação
   */
  auth: (msg: string, data?: any) => {
    if (isDev) {
      console.log(`🔐 [AUTH] ${msg}`, data || '');
    }
  },

  /**
   * Logs de estatísticas/dashboard
   */
  stats: (msg: string, data?: any) => {
    if (isDev) {
      console.log(`📊 [STATS] ${msg}`, data || '');
    }
  },

  /**
   * Logs de performance
   */
  perf: (msg: string, duration?: number) => {
    if (isDev) {
      console.log(`⏱️ [PERF] ${msg}${duration ? ` (${duration}ms)` : ''}`);
    }
  },

  /**
   * Erros - sempre aparecem
   */
  error: (msg: string, error: any) => {
    console.error(`❌ [ERROR] ${msg}`, error);
  },

  /**
   * Avisos - sempre aparecem
   */
  warn: (msg: string, data?: any) => {
    console.warn(`⚠️ [WARN] ${msg}`, data || '');
  }
};
