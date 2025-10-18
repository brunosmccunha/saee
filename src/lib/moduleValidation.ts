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

export const validateModule2 = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.autoriza_avaliacao) {
    errors.push('É necessário informar se autoriza a avaliação');
  }
  
  if (data.autoriza_avaliacao === 'sim') {
    if (!data.nome_autorizador && !data.nome_responsavel) {
      errors.push('Nome do autorizador é obrigatório');
    }
    if (!data.cpf_autorizador && !data.cpf_responsavel) {
      errors.push('CPF do autorizador é obrigatório');
    }
    if (!data.grau_parentesco) errors.push('Grau de parentesco é obrigatório');
    if (!data.data_autorizacao) errors.push('Data da autorização é obrigatória');
    if (!data.assinatura) errors.push('Assinatura é obrigatória');
  }
  
  return { isValid: errors.length === 0, errors };
};

export const validateModule3 = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Dados pessoais
  if (!data.data_nascimento) errors.push('Data de nascimento é obrigatória');
  if (!data.sexo) errors.push('Sexo é obrigatório');
  if (!data.cpf) errors.push('CPF é obrigatório');
  
  // Endereço
  if (!data.cep) errors.push('CEP é obrigatório');
  if (!data.logradouro) errors.push('Logradouro é obrigatório');
  if (!data.numero) errors.push('Número é obrigatório');
  if (!data.bairro) errors.push('Bairro é obrigatório');
  if (!data.cidade) errors.push('Cidade é obrigatória');
  if (!data.uf) errors.push('UF é obrigatório');
  
  // Contato
  if (!data.celular) errors.push('Celular é obrigatório');
  
  return { isValid: errors.length === 0, errors };
};

export const validateModule4 = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Validar pelo menos um responsável (pai, mãe ou outro)
  const hasPai = data.pai_nome && data.pai_cpf;
  const hasMae = data.mae_nome && data.mae_cpf;
  const hasOutro = data.outro_nome && data.outro_cpf;
  
  if (!hasPai && !hasMae && !hasOutro) {
    errors.push('É necessário cadastrar pelo menos um responsável (pai, mãe ou outro)');
  }
  
  return { isValid: errors.length === 0, errors };
};

export const validateModule5 = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Campos obrigatórios de sim/não
  if (data.frequentou_creche === undefined) {
    errors.push('Informar se frequentou creche é obrigatório');
  }
  if (data.frequentou_pre_escola === undefined) {
    errors.push('Informar se frequentou pré-escola é obrigatório');
  }
  if (data.reprovou === undefined) {
    errors.push('Informar se já reprovou é obrigatório');
  }
  if (data.recebeu_aee === undefined) {
    errors.push('Informar se recebeu AEE anteriormente é obrigatório');
  }
  if (data.possui_diagnostico === undefined) {
    errors.push('Informar se possui diagnóstico médico é obrigatório');
  }
  
  return { isValid: errors.length === 0, errors };
};

export const validateModule6 = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.historico_escolar) {
    errors.push('Histórico escolar é obrigatório');
  }
  
  return { isValid: errors.length === 0, errors };
};
