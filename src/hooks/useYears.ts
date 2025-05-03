
// Hook auxiliar para gerenciar anos disponíveis
export const useYears = () => {
  // Gerar anos disponíveis (do ano atual até 10 anos atrás)
  const getAvailableYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i <= 10; i++) {
      years.push(currentYear - i);
    }
    return years;
  };

  return { getAvailableYears };
};
