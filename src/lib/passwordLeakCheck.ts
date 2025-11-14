import { sha1 } from 'crypto-hash';

/**
 * Verifica se uma senha foi encontrada em vazamentos de dados públicos
 * usando a API HaveIBeenPwned com k-anonymity (privacidade total)
 * 
 * @param password - A senha a ser verificada
 * @returns Objeto com isLeaked (boolean) e count (número de vezes vazada)
 */
export async function checkPasswordLeak(password: string): Promise<{
  isLeaked: boolean;
  count: number;
}> {
  try {
    // 1. Calcular SHA-1 da senha
    const hash = await sha1(password);
    const hashUpper = hash.toUpperCase();
    
    // 2. Pegar primeiros 5 caracteres (k-anonymity)
    const prefix = hashUpper.substring(0, 5);
    const suffix = hashUpper.substring(5);
    
    // 3. Consultar API HIBP com timeout de 5 segundos
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(
      `https://api.pwnedpasswords.com/range/${prefix}`,
      {
        method: 'GET',
        headers: {
          'Add-Padding': 'true' // Proteção adicional de privacidade
        },
        signal: controller.signal
      }
    );
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      // Se API falhar, não bloquear (fail-open)
      console.warn('HIBP API unavailable, skipping leak check');
      return { isLeaked: false, count: 0 };
    }
    
    // 4. Verificar se hash completo está na lista retornada
    const data = await response.text();
    const lines = data.split('\n');
    
    for (const line of lines) {
      const [hashSuffix, count] = line.split(':');
      if (hashSuffix === suffix) {
        return {
          isLeaked: true,
          count: parseInt(count, 10)
        };
      }
    }
    
    return { isLeaked: false, count: 0 };
  } catch (error) {
    console.error('Error checking password leak:', error);
    // Fail-open: se der erro, não bloquear usuário
    return { isLeaked: false, count: 0 };
  }
}
