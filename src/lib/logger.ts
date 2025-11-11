/**
 * Sistema de logging que só exibe em desenvolvimento
 * Evita poluir console em produção
 */

const isDev = import.meta.env.DEV;

export const logger = {
  /**
   * Logs de debug - só aparecem em desenvolvimento
   */
  debug: (...args: any[]) => {
    if (isDev) console.log(...args);
  },
  
  /**
   * Logs informativos - só aparecem em desenvolvimento
   */
  info: (...args: any[]) => {
    if (isDev) console.info(...args);
  },
  
  /**
   * Avisos - aparecem sempre
   */
  warn: (...args: any[]) => {
    console.warn(...args);
  },
  
  /**
   * Erros - aparecem sempre
   */
  error: (...args: any[]) => {
    console.error(...args);
  },
};
