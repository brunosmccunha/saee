/**
 * Utilitários para trabalhar com datas no padrão brasileiro
 * Garante que datas sejam sempre no timezone America/Sao_Paulo
 */

/**
 * Retorna a data atual no formato yyyy-MM-dd (padrão HTML5 date input)
 * Usa timezone brasileiro para evitar problemas de UTC
 */
export const getCurrentDateBR = (): string => {
  const now = new Date();
  // Força timezone brasileiro
  const brDate = new Date(now.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  
  const year = brDate.getFullYear();
  const month = String(brDate.getMonth() + 1).padStart(2, '0');
  const day = String(brDate.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};

/**
 * Formata data yyyy-MM-dd para dd/MM/yyyy (exibição brasileira)
 */
export const formatDateBR = (dateString: string): string => {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
};

/**
 * Converte dd/MM/yyyy para yyyy-MM-dd (input HTML5)
 */
export const parseDateBR = (dateString: string): string => {
  if (!dateString) return '';
  const [day, month, year] = dateString.split('/');
  return `${year}-${month}-${day}`;
};

/**
 * Valida se uma data está no formato correto e não é futura
 */
export const isValidAuthorizationDate = (dateString: string): boolean => {
  if (!dateString) return false;
  
  const inputDate = new Date(dateString + 'T12:00:00'); // Meio-dia para evitar problemas de timezone
  const today = new Date(getCurrentDateBR() + 'T12:00:00');
  
  return inputDate <= today;
};
