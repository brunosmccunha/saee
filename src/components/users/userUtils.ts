
export const validateEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validateCPF = (cpf: string): boolean => {
  return cpf.length === 11 && /^\d+$/.test(cpf);
};

export const validatePassword = (password: string): boolean => {
  const hasMinLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(password);
  
  return hasMinLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
};

export const formatId = (id: string): string => {
  // Se o ID for muito longo (como UUIDs), truncar para exibição
  if (id && id.length > 8) {
    return `${id.substring(0, 8)}...`;
  }
  return id;
};
