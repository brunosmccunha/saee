/**
 * Utilitários para trabalhar com datas no padrão brasileiro
 * Garante que datas sejam sempre no timezone America/Sao_Paulo
 */

import { formatInTimeZone, toZonedTime } from 'date-fns-tz';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const BRAZIL_TIMEZONE = 'America/Sao_Paulo';

/**
 * Retorna a data atual no formato yyyy-MM-dd (padrão HTML5 date input)
 * Usa timezone brasileiro para evitar problemas de UTC
 */
export const getCurrentDateBR = (): string => {
  const now = new Date();
  // Força timezone brasileiro
  const brDate = new Date(now.toLocaleString('en-US', { timeZone: BRAZIL_TIMEZONE }));
  
  const year = brDate.getFullYear();
  const month = String(brDate.getMonth() + 1).padStart(2, '0');
  const day = String(brDate.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};

/**
 * Retorna a data/hora atual do Brasil em formato ISO
 */
export const getCurrentDateTimeBR = (): string => {
  return formatInTimeZone(new Date(), BRAZIL_TIMEZONE, "yyyy-MM-dd'T'HH:mm:ssXXX");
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
 * Formata timestamp UTC para formato brasileiro com timezone
 * Converte UTC para America/Sao_Paulo e formata como "dd/MM/yyyy às HH:mm"
 * 
 * @param utcDate - String ISO ou objeto Date em UTC
 * @returns String formatada no padrão brasileiro com hora local do Brasil
 */
export const formatDateTimeBR = (utcDate: string | Date): string => {
  if (!utcDate) return 'Data não disponível';
  
  try {
    // Converte para timezone brasileiro - força parsing como UTC adicionando 'Z' se necessário
    const date = typeof utcDate === 'string' 
      ? new Date(utcDate.endsWith('Z') ? utcDate : utcDate + 'Z')
      : utcDate;
    
    // Verifica se a data é válida
    if (isNaN(date.getTime())) {
      return 'Data inválida';
    }
    
    // Formata diretamente no timezone brasileiro
    return formatInTimeZone(
      date,
      BRAZIL_TIMEZONE,
      "dd/MM/yyyy 'às' HH:mm",
      { locale: ptBR }
    );
  } catch (error) {
    console.error('Erro ao formatar data:', error);
    return 'Data não disponível';
  }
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
