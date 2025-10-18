export const validateModule1 = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.ano_ingresso) errors.push('Ano de ingresso é obrigatório');
  if (!data.situacao_academica) errors.push('Situação acadêmica é obrigatória');
  if (!data.motivo_encaminhamento || data.motivo_encaminhamento.length === 0) {
    errors.push('Motivo do encaminhamento é obrigatório');
  }
  
  // Validar campo condicional
  if (data.motivo_encaminhamento?.includes('Outra situação que ocasione defasagem na aprendizagem') && !data.motivo_outro) {
    errors.push('Especifique a outra situação');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};
