/**
 * Gera senha temporária segura com alta entropia
 * - 12 caracteres
 * - Maiúsculas + minúsculas + números + símbolos
 * - Exemplo: "Kp9#mL2$qX7!"
 */
export const generateTemporaryPassword = (): string => {
  const length = 12;
  const charset = {
    uppercase: 'ABCDEFGHJKLMNPQRSTUVWXYZ', // Excluindo I, O para evitar confusão
    lowercase: 'abcdefghjkmnpqrstuvwxyz', // Excluindo i, l, o
    numbers: '23456789', // Excluindo 0, 1
    symbols: '!@#$%&*'
  };
  
  // Garante pelo menos 1 de cada tipo
  let password = '';
  password += charset.uppercase[Math.floor(Math.random() * charset.uppercase.length)];
  password += charset.lowercase[Math.floor(Math.random() * charset.lowercase.length)];
  password += charset.numbers[Math.floor(Math.random() * charset.numbers.length)];
  password += charset.symbols[Math.floor(Math.random() * charset.symbols.length)];
  
  // Preenche o resto aleatoriamente
  const allChars = charset.uppercase + charset.lowercase + charset.numbers + charset.symbols;
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  // Embaralha para não ter padrão previsível
  return password.split('').sort(() => Math.random() - 0.5).join('');
};
