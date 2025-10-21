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
  
  // Validações básicas obrigatórias
  if (!data.nome_completo) errors.push('Nome completo é obrigatório');
  if (!data.data_nascimento) errors.push('Data de nascimento é obrigatória');
  if (!data.genero) errors.push('Gênero é obrigatório');
  if (data.genero === 'Outro' && !data.genero_outro) errors.push('Especifique o gênero');
  if (!data.telefone_contato) errors.push('Telefone para contato é obrigatório');
  if (!data.email) errors.push('E-mail é obrigatório');
  
  // Validar responsáveis (pelo menos um cadastrado)
  if (!data.responsaveis || data.responsaveis.length === 0) {
    errors.push('Cadastre pelo menos um responsável/familiar');
  } else {
    // Validar dados de cada responsável
    data.responsaveis.forEach((resp: any, index: number) => {
      if (!resp.grau_parentesco) errors.push(`Responsável ${index + 1}: Grau de parentesco é obrigatório`);
      if (!resp.nome) errors.push(`Responsável ${index + 1}: Nome é obrigatório`);
      if (!resp.cpf) errors.push(`Responsável ${index + 1}: CPF é obrigatório`);
      if (!resp.telefone) errors.push(`Responsável ${index + 1}: Telefone é obrigatório`);
    });
  }
  
  // Validações condicionais
  if (data.possui_filhos === 'sim' && !data.quantidade_filhos) {
    errors.push('Informe a quantidade de filhos');
  }
  
  if (data.beneficiario_programa_social?.includes('Outro') && !data.beneficiario_outro) {
    errors.push('Especifique qual programa social');
  }
  
  if (data.trabalha === 'sim') {
    if (!data.horario_trabalho) errors.push('Informe o horário de trabalho');
    if (!data.jornada_trabalho) errors.push('Informe a jornada de trabalho');
    if (!data.dias_trabalho || data.dias_trabalho.length === 0) {
      errors.push('Informe os dias de trabalho');
    }
  }
  
  // Validar mapa de interesses (pelo menos alguns campos preenchidos)
  const mapaFields = [
    'eu_sou', 'fico_feliz_quando', 'aprendo_melhor_quando', 
    'objetivos_escola', 'meu_sonho', 'objetivo_profissional'
  ];
  const mapaPreenchido = mapaFields.some(field => data[field]);
  if (!mapaPreenchido) {
    errors.push('Preencha pelo menos alguns campos do Mapa de Interesses');
  }
  
  // Validar comportamento (pelo menos um contexto preenchido)
  const comportamentoFields = [
    'comportamento_casa', 'comportamento_responsaveis', 
    'comportamento_escola'
  ];
  const comportamentoPreenchido = comportamentoFields.some(field => 
    data[field] && data[field].length > 0
  );
  if (!comportamentoPreenchido) {
    errors.push('Preencha pelo menos um contexto de comportamento');
  }
  
  // Validar AVDs (pelo menos metade preenchida)
  const avdFields = [
    'alimentar_se', 'dormir', 'acordar', 'utilizar_banheiro', 
    'tomar_banho', 'vestir_se', 'estudar', 'ir_escola'
  ];
  const avdPreenchidas = avdFields.filter(field => data[field]).length;
  if (avdPreenchidas < avdFields.length / 2) {
    errors.push('Preencha pelo menos metade das atividades de vida diária');
  }
  
  return { isValid: errors.length === 0, errors };
};

export const validateModule4 = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.responsavel1_nome) errors.push('Nome do responsável 1 é obrigatório');
  if (data.possui_irmaos === 'sim' && !data.quantidade_irmaos) {
    errors.push('Informe a quantidade de irmãos');
  }
  if (data.irmao_afinidade_genero === 'Outro' && !data.irmao_afinidade_genero_outro) {
    errors.push('Especifique o gênero do irmão');
  }
  if (data.identificacao_familiar === 'sim' && !data.identificacao_quem) {
    errors.push('Informe com quem o estudante se identifica');
  }
  if (data.relacao_negativa === 'sim' && !data.relacao_negativa_quem) {
    errors.push('Informe com quem o estudante não se dá bem');
  }
  if (data.acompanhamento_psicologico === 'sim' && !data.acompanhamento_grau_parentesco) {
    errors.push('Informe o grau de parentesco de quem faz acompanhamento');
  }
  if (data.acesso_outras_fontes && data.acesso_outras_fontes !== 'nunca' && !data.acesso_outras_qual) {
    errors.push('Especifique quais outras fontes de informação');
  }
  if (data.outra_hipotese_diagnostica === 'sim' && !data.outra_hipotese_qual) {
    errors.push('Especifique qual é a outra hipótese diagnóstica');
  }
  
  return { isValid: errors.length === 0, errors };
};

export const validateModule5 = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Campos obrigatórios de sim/não (existentes)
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
  
  // Validações condicionais dos novos campos
  if (data.retencao === 'sim') {
    if (!data.retencao_quantas) {
      errors.push('Informe quantas vezes o estudante foi retido');
    }
    if (!data.retencao_anos) {
      errors.push('Informe em quais anos o estudante foi retido');
    }
  }
  
  // Validar datas lógicas
  if (data.ultima_escola_ano_ingresso && data.ultima_escola_ano_saida) {
    const anoIngresso = parseInt(data.ultima_escola_ano_ingresso);
    const anoSaida = parseInt(data.ultima_escola_ano_saida);
    if (anoSaida < anoIngresso) {
      errors.push('O ano de saída não pode ser anterior ao ano de ingresso');
    }
  }
  
  return { isValid: errors.length === 0, errors };
};

export const validateModule6 = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.historico_escolar) {
    errors.push('Histórico escolar é obrigatório');
  }
  
  // Validações condicionais dos novos campos
  if (data.recurso_nao_adaptado === 'sim' && !data.recurso_nao_adaptado_qual) {
    errors.push('Especifique qual recurso não estava adaptado');
  }
  
  if (data.mesmas_atividades === 'nao' || data.mesmas_atividades === 'as_vezes') {
    if (!data.motivo_diferente) {
      errors.push('Informe o motivo das atividades serem diferentes');
    }
    if (!data.onde_realizava) {
      errors.push('Informe onde as atividades eram realizadas');
    }
  }
  
  if ((data.adaptacoes_feitas === 'sim' || data.adaptacoes_feitas === 'as_vezes') && !data.adaptacoes_feitas_quais) {
    errors.push('Especifique quais adaptações foram feitas');
  }
  
  if (data.informacao_relevante === 'sim' && !data.informacao_relevante_qual) {
    errors.push('Especifique qual informação relevante');
  }
  
  return { isValid: errors.length === 0, errors };
};
