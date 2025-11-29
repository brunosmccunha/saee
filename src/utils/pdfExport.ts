import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  addProfessionalHeader,
  addSectionHeader,
  addSubsectionHeader,
  addTextField,
  addTextareaField,
  addArrayField,
  addDateField,
  addDocumentMetadata,
  addFooter,
  checkNewPage,
  PDF_STYLES,
  PDF_SPACING
} from './pdfStyles';
import {
  formatArrayField,
  formatDateField,
  formatBooleanField,
  formatTextField,
  formatLabel,
  hasValue
} from './pdfFieldFormatters';
import {
  PAEE_MODULE_1_STRUCTURE,
  PAEE_MODULE_2_SECTIONS,
  PAEE_MODULE_3_SECTIONS,
  PAEE_MODULE_4_SECTIONS,
  PAEE_MODULE_5_SECTIONS,
  PAEE_MODULE_6_SECTIONS,
  PEI_MODULE_STRUCTURES,
  PEA_MODULE_1_STRUCTURE,
  RAI_MODULE_1_SECTIONS,
  FieldDefinition
} from './pdfModuleStructures';

const SYSTEM_NAME = 'Sistema SAEE';

// ===========================
// HELPER FUNCTIONS
// ===========================

const addFieldFromDefinition = (
  doc: jsPDF,
  field: FieldDefinition,
  data: any,
  yPos: number,
  indent: number = 16
): number => {
  const value = data[field.key];
  
  // Ignorar campos vazios usando hasValue
  if (!hasValue(value)) return yPos;
  
  switch (field.type) {
    case 'date':
      return addDateField(doc, field.label, value, yPos, indent);
    case 'array':
      const arrayValue = Array.isArray(value) ? value : [value];
      if (arrayValue.length === 0) return yPos;
      return addArrayField(doc, field.label, arrayValue, yPos, indent);
    case 'textarea':
      return addTextareaField(doc, field.label, formatTextField(value), yPos, indent);
    case 'boolean':
      return addTextField(doc, field.label, formatBooleanField(value), yPos, indent);
    case 'number':
      return addTextField(doc, field.label, String(value), yPos, indent);
    default:
      return addTextField(doc, field.label, formatTextField(value), yPos, indent);
  }
};

const renderResponsaveis = (doc: jsPDF, responsaveis: any[], yPos: number): number => {
  if (!responsaveis || responsaveis.length === 0) return yPos;
  
  responsaveis.forEach((resp, index) => {
    yPos = addSubsectionHeader(doc, `Responsável ${index + 1}`, yPos);
    
    if (resp.grau_parentesco) {
      yPos = addTextField(doc, 'Grau de Parentesco', resp.grau_parentesco, yPos, 18);
    }
    if (resp.nome) {
      yPos = addTextField(doc, 'Nome', resp.nome, yPos, 18);
    }
    if (resp.cpf) {
      yPos = addTextField(doc, 'CPF', resp.cpf, yPos, 18);
    }
    if (resp.telefone) {
      yPos = addTextField(doc, 'Telefone', resp.telefone, yPos, 18);
    }
    if (resp.email) {
      yPos = addTextField(doc, 'E-mail', resp.email, yPos, 18);
    }
    if (resp.profissao) {
      yPos = addTextField(doc, 'Profissão', resp.profissao, yPos, 18);
    }
    if (resp.escolaridade) {
      yPos = addTextField(doc, 'Escolaridade', resp.escolaridade, yPos, 18);
    }
    
    yPos += 3;
  });
  
  return yPos;
};

// ===========================
// EXPORTAR PAEE
// ===========================

export const exportPAEEToPDF = (paeeData: any): jsPDF => {
  const doc = new jsPDF();
  let pageNumber = 1;
  
  // Header profissional
  addProfessionalHeader(
    doc,
    'SAEE - Sistema de Atendimento Educacional Especializado',
    'PAEE - Plano de Atendimento Educacional Especializado'
  );
  
  let yPos = 40;
  
  // Dados do Estudante
  yPos = addSectionHeader(doc, 'Dados do Estudante', yPos);
  yPos += PDF_SPACING.afterSection;
  
  if (paeeData.student) {
    yPos = addTextField(doc, 'Nome', paeeData.student.name, yPos);
    yPos = addTextField(doc, 'Identificador', paeeData.student.identifier || 'N/A', yPos);
  }
  
  // Metadados do Documento
  ({ yPos, pageNumber } = checkNewPage(doc, yPos, 40, pageNumber));
  yPos = addDocumentMetadata(doc, {
    createdBy: paeeData.creator?.name || 'Não informado',
    createdAt: paeeData.created_at,
    status: paeeData.status,
    updatedAt: paeeData.updated_at
  }, yPos);
  
  yPos += PDF_SPACING.betweenModules;
  
  // Módulos ordenados
  if (paeeData.modules && paeeData.modules.length > 0) {
    const sortedModules = [...paeeData.modules].sort((a, b) => 
      a.module_number - b.module_number
    );
    
    sortedModules.forEach((module: any, moduleIndex: number) => {
      ({ yPos, pageNumber } = checkNewPage(doc, yPos, 30, pageNumber));
      
      // Header do Módulo
      yPos = addSectionHeader(doc, `Módulo ${module.module_number}`, yPos);
      yPos += PDF_SPACING.afterSection;
      
      const moduleData = module.module_data || {};
      
      // Ignorar campos de assinaturas e conclusão
      const filteredData = { ...moduleData };
      delete filteredData.assinaturas;
      delete filteredData.data_conclusao;
      delete filteredData.concluido_por;
      
      // ==========================================
      // RENDERIZAÇÃO ESTRUTURADA POR MÓDULO PAEE
      // ==========================================
      
      const moduleNumber = module.module_number;
      
      // Títulos dos módulos PAEE
      const PAEE_MODULE_TITLES: Record<number, string> = {
        1: 'Informações Educacionais Atuais',
        2: 'Dados Pessoais do Estudante',
        3: 'Dados Pessoais da Família',
        4: 'Escolarização Prévia (Família)',
        5: 'Escolarização (Instituição)',
        6: 'Autorização para Criação do PEI'
      };
      
      // Função auxiliar para formatar valores
      const formatValue = (value: any, type?: string): string => {
        if (!hasValue(value)) return '-';
        
        if (type === 'boolean') return formatBooleanField(value);
        if (type === 'date') return formatDateField(String(value));
        if (type === 'array') return formatArrayField(value);
        
        return formatTextField(value);
      };
      
      // Helper para renderizar campo
      const renderField = (field: { key: string; label: string; type?: string }) => {
        if (field.type === 'responsaveis') {
          const responsaveis = filteredData[field.key];
          if (Array.isArray(responsaveis) && responsaveis.length > 0) {
            yPos = renderResponsaveis(doc, responsaveis, yPos);
          }
        } else {
          const value = filteredData[field.key];
          if (hasValue(value)) {
            const formattedValue = formatValue(value, field.type);
            if (formattedValue !== '-') {
              ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
              
              if (field.type === 'array' && Array.isArray(value)) {
                yPos = addArrayField(doc, field.label, value, yPos);
              } else if (typeof value === 'string' && value.length > 100) {
                yPos = addTextareaField(doc, field.label, formattedValue, yPos);
              } else {
                yPos = addTextField(doc, field.label, formattedValue, yPos);
              }
            }
          }
        }
      };
      
      // MÓDULO 1: Lista simples de campos
      if (moduleNumber === 1) {
        const MODULE_1_FIELDS = [
          { key: 'ano_ingresso', label: 'Ano de Ingresso' },
          { key: 'escolaridade_atual', label: 'Escolaridade Atual' },
          { key: 'situacao_academica', label: 'Situação Acadêmica' },
          { key: 'motivo_encaminhamento', label: 'Motivo do Encaminhamento' },
          { key: 'motivo_outro', label: 'Especificação do Motivo' }
        ];
        
        MODULE_1_FIELDS.forEach(renderField);
      }
      
      // MÓDULO 2: Seções organizadas
      else if (moduleNumber === 2) {
        const MODULE_2_SECTIONS: Record<string, Array<{ key: string; label: string; type?: string }>> = {
          'Informações Pessoais': [
            { key: 'nome_completo', label: 'Nome Completo' },
            { key: 'data_nascimento', label: 'Data de Nascimento', type: 'date' },
            { key: 'genero', label: 'Gênero' },
            { key: 'genero_outro', label: 'Gênero (Outro)' },
            { key: 'telefone_contato', label: 'Telefone para Contato' },
            { key: 'email', label: 'E-mail' }
          ],
          'Situação Familiar e Social': [
            { key: 'possui_filhos', label: 'Possui Filhos', type: 'boolean' },
            { key: 'quantidade_filhos', label: 'Quantidade de Filhos' },
            { key: 'trabalha', label: 'Trabalha', type: 'boolean' },
            { key: 'horario_trabalho', label: 'Horário de Trabalho' },
            { key: 'jornada_trabalho', label: 'Jornada de Trabalho' },
            { key: 'dias_trabalho', label: 'Dias de Trabalho', type: 'array' },
            { key: 'beneficiario_programa_social', label: 'Beneficiário de Programa Social', type: 'boolean' },
            { key: 'beneficiario_outro', label: 'Outro Programa Social' }
          ],
          'Mapa de Interesses': [
            { key: 'eu_sou', label: 'Eu Sou' },
            { key: 'me_sinto_melhor_quando', label: 'Me Sinto Melhor Quando' },
            { key: 'me_preocupa_atualmente', label: 'Me Preocupa Atualmente' },
            { key: 'perco_calma_quando', label: 'Perco a Calma Quando' },
            { key: 'fico_feliz_quando', label: 'Fico Feliz Quando' },
            { key: 'tenho_medo_de', label: 'Tenho Medo De' },
            { key: 'sinto_orgulho_quando', label: 'Sinto Orgulho Quando' },
            { key: 'tres_palavras', label: 'Três Palavras que me Descrevem' },
            { key: 'gostaria_aprender', label: 'Gostaria de Aprender' },
            { key: 'as_vezes_preocupado', label: 'Às Vezes me Preocupo Com' },
            { key: 'gostaria_de_ser', label: 'Gostaria de Ser' },
            { key: 'fora_escola_gosto', label: 'Fora da Escola Gosto de' },
            { key: 'faco_melhor', label: 'Faço Melhor' },
            { key: 'me_divirto_quando', label: 'Me Divirto Quando' },
            { key: 'penso_muito_em', label: 'Penso Muito Em' },
            { key: 'aprendo_melhor_quando', label: 'Aprendo Melhor Quando' },
            { key: 'nao_gosto_de', label: 'Não Gosto De' },
            { key: 'me_sinto_desafiado', label: 'Me Sinto Desafiado Quando' },
            { key: 'objetivos_escola', label: 'Objetivos na Escola' },
            { key: 'meu_sonho', label: 'Meu Sonho' },
            { key: 'objetivo_profissional', label: 'Objetivo Profissional' }
          ],
          'Autonomia - Comportamento': [
            { key: 'comportamento_casa', label: 'Comportamento em Casa', type: 'array' },
            { key: 'comportamento_casa_outro', label: 'Comportamento em Casa (Outro)' },
            { key: 'comportamento_responsaveis', label: 'Comportamento com Responsáveis', type: 'array' },
            { key: 'comportamento_responsaveis_outro', label: 'Comportamento com Responsáveis (Outro)' },
            { key: 'comportamento_irmaos', label: 'Comportamento com Irmãos', type: 'array' },
            { key: 'comportamento_irmaos_outro', label: 'Comportamento com Irmãos (Outro)' },
            { key: 'comportamento_outras_pessoas', label: 'Comportamento com Outras Pessoas', type: 'array' },
            { key: 'comportamento_outras_pessoas_outro', label: 'Comportamento com Outras Pessoas (Outro)' },
            { key: 'comportamento_escola', label: 'Comportamento na Escola', type: 'array' },
            { key: 'comportamento_escola_outro', label: 'Comportamento na Escola (Outro)' }
          ],
          'Lazer e Sono': [
            { key: 'preferencia_lazer', label: 'Preferência de Lazer', type: 'array' },
            { key: 'qual_lazer', label: 'Qual Lazer' },
            { key: 'qualidade_sono', label: 'Qualidade do Sono' }
          ],
          'Independência nas AVDs': [
            { key: 'alimentar_se', label: 'Alimentar-se' },
            { key: 'dormir', label: 'Dormir' },
            { key: 'acordar', label: 'Acordar' },
            { key: 'locomover_casa', label: 'Locomover-se em Casa' },
            { key: 'utilizar_banheiro', label: 'Utilizar Banheiro' },
            { key: 'escovar_dentes', label: 'Escovar Dentes' },
            { key: 'tomar_banho', label: 'Tomar Banho' },
            { key: 'vestir_se', label: 'Vestir-se' },
            { key: 'estudar', label: 'Estudar' },
            { key: 'organizar_limpar_lar', label: 'Organizar/Limpar o Lar' },
            { key: 'organizar_material_escolar', label: 'Organizar Material Escolar' },
            { key: 'sair_casa_sozinho', label: 'Sair de Casa Sozinho' },
            { key: 'ir_casa_parentes', label: 'Ir à Casa de Parentes' },
            { key: 'ir_passeios', label: 'Ir a Passeios' },
            { key: 'ir_escola', label: 'Ir à Escola' },
            { key: 'interagir_pares', label: 'Interagir com Pares' },
            { key: 'necessita_apoio_outra_atividade', label: 'Necessita Apoio em Outra Atividade', type: 'boolean' },
            { key: 'qual_atividade_apoio', label: 'Qual Atividade Necessita Apoio' }
          ]
        };
        
        Object.entries(MODULE_2_SECTIONS).forEach(([sectionTitle, fields]) => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
          yPos = addSubsectionHeader(doc, sectionTitle, yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          fields.forEach(renderField);
        });
      }
      
      // MÓDULO 3: Responsáveis + outras seções
      else if (moduleNumber === 3) {
        const MODULE_3_SECTIONS: Record<string, Array<{ key: string; label: string; type?: string }>> = {
          'Responsáveis/Familiares': [
            { key: 'responsaveis', label: 'Responsáveis/Familiares', type: 'responsaveis' }
          ],
          'Composição Familiar': [
            { key: 'membros_convivem', label: 'Membros que Convivem', type: 'array' },
            { key: 'possui_irmaos', label: 'Possui Irmãos', type: 'boolean' },
            { key: 'quantidade_irmaos', label: 'Quantidade de Irmãos' },
            { key: 'irmaos_mais_velhos', label: 'Irmãos Mais Velhos' },
            { key: 'irmaos_mais_novos', label: 'Irmãos Mais Novos' }
          ],
          'Desenvolvimento e Saúde': [
            { key: 'diagnostico_deficiencia_tea', label: 'Diagnóstico de Deficiência/TEA', type: 'boolean' },
            { key: 'tipo_deficiencia', label: 'Tipo de Deficiência', type: 'array' },
            { key: 'usa_medicamento', label: 'Usa Medicamento', type: 'boolean' },
            { key: 'medicamentos_quais', label: 'Quais Medicamentos' },
            { key: 'alergias', label: 'Possui Alergias', type: 'boolean' },
            { key: 'alergias_quais', label: 'Quais Alergias' }
          ],
          'Acompanhamentos': [
            { key: 'faz_acompanhamento', label: 'Faz Acompanhamento', type: 'boolean' },
            { key: 'acompanhamento_quais', label: 'Quais Acompanhamentos', type: 'array' }
          ],
          'Expectativas': [
            { key: 'expectativas_desenvolvimento', label: 'Expectativas de Desenvolvimento' },
            { key: 'maior_desejo', label: 'Maior Desejo' },
            { key: 'objetivos_educacionais', label: 'Objetivos Educacionais' }
          ],
          'Contexto Socioeconômico': [
            { key: 'renda_familiar', label: 'Renda Familiar' },
            { key: 'acesso_livros', label: 'Acesso a Livros', type: 'boolean' },
            { key: 'acesso_internet', label: 'Acesso à Internet', type: 'boolean' },
            { key: 'saneamento_basico', label: 'Saneamento Básico', type: 'boolean' }
          ]
        };
        
        Object.entries(MODULE_3_SECTIONS).forEach(([sectionTitle, fields]) => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
          yPos = addSubsectionHeader(doc, sectionTitle, yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          fields.forEach(renderField);
        });
      }
      
      // MÓDULO 4: Trajetória escolar
      else if (moduleNumber === 4) {
        const MODULE_4_SECTIONS: Record<string, Array<{ key: string; label: string; type?: string }>> = {
          'Creche': [
            { key: 'frequentou_creche', label: 'Frequentou Creche', type: 'boolean' },
            { key: 'creche_instituicao', label: 'Instituição da Creche' },
            { key: 'creche_periodo', label: 'Período na Creche' }
          ],
          'Pré-escola': [
            { key: 'frequentou_preescola', label: 'Frequentou Pré-escola', type: 'boolean' },
            { key: 'preescola_instituicao', label: 'Instituição da Pré-escola' }
          ],
          'Trajetória Escolar': [
            { key: 'quantas_escolas', label: 'Quantas Escolas Frequentou' },
            { key: 'ultima_escola_nome', label: 'Nome da Última Escola' },
            { key: 'ultima_escola_tipo', label: 'Tipo da Última Escola' }
          ],
          'Reprovação': [
            { key: 'ja_reprovou', label: 'Já Reprovou', type: 'boolean' },
            { key: 'retencao_motivo', label: 'Motivo da Retenção' }
          ],
          'Sala de Recursos': [
            { key: 'usava_srm', label: 'Usava Sala de Recursos Multifuncionais', type: 'boolean' },
            { key: 'srm_frequencia', label: 'Frequência na SRM' }
          ]
        };
        
        Object.entries(MODULE_4_SECTIONS).forEach(([sectionTitle, fields]) => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
          yPos = addSubsectionHeader(doc, sectionTitle, yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          fields.forEach(renderField);
        });
      }
      
      // MÓDULO 5: Escolarização (Instituição)
      else if (moduleNumber === 5) {
        const MODULE_5_SECTIONS: Record<string, Array<{ key: string; label: string; type?: string }>> = {
          'Histórico Escolar': [
            { key: 'historico_escolar', label: 'Histórico Escolar' },
            { key: 'disciplinas_dificuldade', label: 'Disciplinas com Dificuldade', type: 'array' },
            { key: 'disciplinas_desempenho', label: 'Disciplinas com Bom Desempenho', type: 'array' }
          ],
          'Desenvolvimento': [
            { key: 'registrou_desenvolvimento', label: 'Registrou Desenvolvimento', type: 'boolean' },
            { key: 'dificuldades_facilidades_professores', label: 'Dificuldades e Facilidades' }
          ],
          'Tecnologia Assistiva': [
            { key: 'escola_dispunha_ta', label: 'Escola Dispunha de Tecnologia Assistiva', type: 'boolean' },
            { key: 'teve_apoio_ta', label: 'Teve Apoio de TA', type: 'boolean' },
            { key: 'ta_quais', label: 'Quais Tecnologias', type: 'array' }
          ],
          'Comportamento': [
            { key: 'demonstrava_interesse', label: 'Demonstrava Interesse', type: 'boolean' },
            { key: 'bom_relacionamento', label: 'Bom Relacionamento', type: 'boolean' }
          ],
          'Comunicação': [
            { key: 'forma_comunicacao', label: 'Forma de Comunicação', type: 'array' },
            { key: 'linguagem_receptiva', label: 'Linguagem Receptiva' },
            { key: 'linguagem_expressiva', label: 'Linguagem Expressiva' }
          ],
          'Avaliações': [
            { key: 'precisava_prova_adaptada', label: 'Precisava de Prova Adaptada', type: 'boolean' },
            { key: 'adaptacoes_feitas', label: 'Adaptações Feitas', type: 'array' }
          ],
          'Relatórios': [
            { key: 'ha_relatorios_anteriores', label: 'Há Relatórios Anteriores', type: 'boolean' },
            { key: 'envolvimento_familia', label: 'Envolvimento da Família' }
          ]
        };
        
        Object.entries(MODULE_5_SECTIONS).forEach(([sectionTitle, fields]) => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
          yPos = addSubsectionHeader(doc, sectionTitle, yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          fields.forEach(renderField);
        });
      }
      
      // MÓDULO 6: Autorização
      else if (moduleNumber === 6) {
        const responseData = filteredData.response_data || {};
        
        // Status da Autorização
        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 30, pageNumber));
        yPos = addSubsectionHeader(doc, 'Status da Autorização', yPos);
        yPos += PDF_SPACING.afterSubsection;
        
        let statusText = '⏳ Pendente';
        if (filteredData.authorization_status === 'authorized') {
          statusText = '✅ Autorizado';
        } else if (filteredData.authorization_status === 'denied') {
          statusText = '❌ Não Autorizado';
        }
        yPos = addTextField(doc, 'Status', statusText, yPos);
        yPos += 5;
        
        // Dados do Autorizador
        if (responseData.nome_autorizador || responseData.cpf_autorizador) {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 40, pageNumber));
          yPos = addSubsectionHeader(doc, 'Dados do Autorizador', yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          if (responseData.nome_autorizador) {
            yPos = addTextField(doc, 'Nome do Autorizador', responseData.nome_autorizador, yPos);
          }
          if (responseData.cpf_autorizador) {
            yPos = addTextField(doc, 'CPF do Autorizador', responseData.cpf_autorizador, yPos);
          }
          if (responseData.assinatura) {
            yPos = addTextField(doc, 'Assinatura Digital', responseData.assinatura, yPos);
          }
          if (responseData.observacoes) {
            yPos = addTextareaField(doc, 'Observações', responseData.observacoes, yPos);
          }
          yPos += 5;
        }
        
        // Confirmação Administrativa
        if (filteredData.confirmed) {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 30, pageNumber));
          yPos = addSubsectionHeader(doc, 'Confirmação Administrativa', yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          yPos = addTextField(doc, 'Confirmado', 'Sim', yPos);
          if (filteredData.confirmed_at) {
            yPos = addTextField(doc, 'Data de Confirmação', formatDateField(filteredData.confirmed_at), yPos);
          }
          yPos += 5;
        }
      }
      
      // Assinaturas
      if (moduleData.assinaturas && moduleData.assinaturas.length > 0) {
        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
        yPos += PDF_SPACING.beforeSignatures;
        yPos = addSubsectionHeader(doc, 'Assinaturas', yPos);
        yPos += PDF_SPACING.afterSubsection;
        
        moduleData.assinaturas.forEach((assinatura: any, idx: number) => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 10, pageNumber));
          
          doc.setFontSize(PDF_STYLES.fonts.small);
          doc.setFont('helvetica', 'bold');
          doc.text(`${idx + 1}. ${assinatura.user_name}`, 18, yPos);
          doc.setFont('helvetica', 'normal');
          doc.text(` - ${new Date(assinatura.signed_at).toLocaleDateString('pt-BR')}`, 80, yPos);
          yPos += PDF_SPACING.betweenSignatures;
        });
        
        if (moduleData.data_conclusao) {
          yPos = addTextField(doc, 'Data de conclusão', formatDateField(moduleData.data_conclusao), yPos, 18);
          if (moduleData.concluido_por) {
            yPos = addTextField(doc, 'Concluído por', moduleData.concluido_por, yPos, 18);
          }
        }
      }
      
      yPos += PDF_SPACING.betweenModules;
    });
  }
  
  // Rodapé final
  addFooter(doc, pageNumber);
  
  return doc;
};

// ===========================
// EXPORTAR PEI
// ===========================

export const exportPEIToPDF = async (peiData: any): Promise<jsPDF> => {
  const doc = new jsPDF();
  let pageNumber = 1;
  
  // Header profissional
  addProfessionalHeader(
    doc,
    'SAEE - Sistema de Atendimento Educacional Especializado',
    'PEI - Plano Educacional Individualizado'
  );
  
  let yPos = 40;
  
  // Informações do PEI
  yPos = addSectionHeader(doc, 'Informações do PEI', yPos);
  yPos += PDF_SPACING.afterSection;
  
  if (peiData.paee?.student) {
    yPos = addTextField(doc, 'Estudante', peiData.paee.student.name, yPos);
  }
  if (peiData.course) {
    yPos = addTextField(doc, 'Curso', peiData.course.name, yPos);
  }
  yPos = addTextField(doc, 'Ano Letivo', String(peiData.school_year), yPos);
  yPos = addTextField(doc, 'Semestre', peiData.school_semester, yPos);
  if (peiData.turno) {
    yPos = addTextField(doc, 'Turno', peiData.turno, yPos);
  }
  
  // Metadados
  ({ yPos, pageNumber } = checkNewPage(doc, yPos, 40, pageNumber));
  yPos = addDocumentMetadata(doc, {
    createdBy: peiData.creator?.name || 'Não informado',
    createdAt: peiData.created_at,
    status: peiData.status,
    updatedAt: peiData.updated_at
  }, yPos);
  
  yPos += PDF_SPACING.betweenModules;
  
  // Módulos do PEI (7 a 11)
  if (peiData.modules && peiData.modules.length > 0) {
    // Importar supabase para buscar disciplinas
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY
    );
    
    for (const module of peiData.modules) {
      ({ yPos, pageNumber } = checkNewPage(doc, yPos, 30, pageNumber));
      
      yPos = addSectionHeader(doc, `Módulo ${module.module_number}`, yPos);
      yPos += PDF_SPACING.afterSection;
      yPos += PDF_SPACING.afterSection;
      
      const moduleData = module.module_data || {};
      const structure = PEI_MODULE_STRUCTURES[module.module_number];
      
      // Módulo 8: buscar nomes das disciplinas
      if (module.module_number === 8 && moduleData.disciplinas_selecionadas) {
        const { data: disciplines } = await supabase
          .from('disciplines')
          .select('id, name')
          .in('id', moduleData.disciplinas_selecionadas);
        
        moduleData.disciplinas_nomes = disciplines?.map(d => d.name) || [];
      }
      
      // Ignorar campos de assinaturas
      const filteredData = { ...moduleData };
      delete filteredData.assinaturas;
      delete filteredData.data_conclusao;
      delete filteredData.concluido_por;
      
      if (structure) {
        // Agrupar por seção se existir
        const sections: Record<string, FieldDefinition[]> = {};
        structure.forEach(field => {
          const sectionName = field.section || 'Geral';
          if (!sections[sectionName]) sections[sectionName] = [];
          sections[sectionName].push(field);
        });
        
        // Renderizar seções
        Object.entries(sections).forEach(([sectionName, fields]) => {
          // Verificar se há dados nesta seção
          const hasData = fields.some(field => hasValue(filteredData[field.key]));
          
          if (!hasData) return; // Pular seção vazia
          
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
          
          if (sectionName !== 'Geral') {
            yPos = addSubsectionHeader(doc, sectionName, yPos);
            yPos += PDF_SPACING.afterSubsection;
          }
          
          fields.forEach(field => {
            ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
            yPos = addFieldFromDefinition(doc, field, filteredData, yPos);
          });
          
          yPos += PDF_SPACING.afterSubsection;
        });
      } else {
        // Renderizar campos genéricos
        Object.entries(filteredData).forEach(([key, value]) => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
          
          const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          if (Array.isArray(value)) {
            yPos = addArrayField(doc, label, value, yPos);
          } else if (typeof value === 'string' && value.length > 50) {
            yPos = addTextareaField(doc, label, value, yPos);
          } else {
            yPos = addTextField(doc, label, formatTextField(value), yPos);
          }
        });
      }
      
      // Assinaturas
      if (moduleData.assinaturas && moduleData.assinaturas.length > 0) {
        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
        yPos += PDF_SPACING.beforeSignatures;
        yPos = addSubsectionHeader(doc, 'Assinaturas', yPos);
        yPos += PDF_SPACING.afterSubsection;
        
        moduleData.assinaturas.forEach((assinatura: any) => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 10, pageNumber));
          
          const roleLabel = 'Coordenador';
          const signDate = formatDateField(assinatura.signed_at);
          
          doc.setFontSize(PDF_STYLES.fonts.small);
          doc.text(`${assinatura.user_name} (${roleLabel})`, 18, yPos);
          yPos += 3.5;
          doc.text(`Data: ${signDate}`, 18, yPos);
          yPos += PDF_SPACING.betweenSignatures;
        });
        
        if (moduleData.data_conclusao) {
          yPos = addTextField(doc, 'Concluído em', formatDateField(moduleData.data_conclusao), yPos, 18);
          if (moduleData.concluido_por) {
            yPos = addTextField(doc, 'Por', moduleData.concluido_por, yPos, 18);
          }
        }
      }
      
      yPos += PDF_SPACING.betweenModules;
    }
  }
  
  // Disciplinas
  if (peiData.disciplines && peiData.disciplines.length > 0) {
    ({ yPos, pageNumber } = checkNewPage(doc, yPos, 50, pageNumber));
    
    yPos = addSectionHeader(doc, 'Disciplinas', yPos);
    
    const disciplineData = peiData.disciplines.map((d: any) => [
      d.discipline?.name || 'N/A',
      d.needs_adaptation ? 'Sim' : 'Não',
      d.justification || '-'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Disciplina', 'Necessita Adaptação', 'Justificativa']],
      body: disciplineData,
      styles: { fontSize: 9 },
      headStyles: { 
        fillColor: [46, 125, 50],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      }
    });
  }
  
  addFooter(doc, pageNumber);
  
  return doc;
};

// ===========================
// EXPORTAR PEA
// ===========================

export const exportPEAToPDF = (peaData: any): jsPDF => {
  const doc = new jsPDF();
  let pageNumber = 1;
  
  // Header profissional
  addProfessionalHeader(
    doc,
    'SAEE - Sistema de Atendimento Educacional Especializado',
    'PEA - Plano de Ensino Adaptado'
  );
  
  let yPos = 40;
  
  // Informações do PEA
  yPos = addSectionHeader(doc, 'Informações do PEA', yPos);
  yPos += PDF_SPACING.afterSection;
  
  if (peaData.pei_discipline?.discipline) {
    yPos = addTextField(doc, 'Disciplina', peaData.pei_discipline.discipline.name, yPos);
  }
  if (peaData.teacher) {
    yPos = addTextField(doc, 'Docente', peaData.teacher.name, yPos);
  }
  if (peaData.pei_discipline?.pei?.paee?.student) {
    yPos = addTextField(doc, 'Estudante', peaData.pei_discipline.pei.paee.student.name, yPos);
  }
  if (peaData.periodicidade_avaliacao) {
    yPos = addTextField(doc, 'Periodicidade de Avaliação', peaData.periodicidade_avaliacao, yPos);
  }
  if (peaData.prazo_conclusao) {
    yPos = addDateField(doc, 'Prazo de Conclusão', peaData.prazo_conclusao, yPos);
  }
  
  yPos += 2;
  
  // Metadados
  ({ yPos, pageNumber } = checkNewPage(doc, yPos, 40, pageNumber));
  yPos = addDocumentMetadata(doc, {
    createdBy: peaData.creator?.name || 'Não informado',
    createdAt: peaData.created_at,
    status: peaData.status,
    updatedAt: peaData.updated_at
  }, yPos);
  
  yPos += PDF_SPACING.betweenModules;
  
  // Conteúdo do PEA
  if (peaData.modules && peaData.modules.length > 0) {
    peaData.modules.forEach((module: any) => {
      ({ yPos, pageNumber } = checkNewPage(doc, yPos, 30, pageNumber));
      
      yPos = addSectionHeader(doc, 'Conteúdo do PEA', yPos);
      
      const moduleData = module.module_data || {};
      
      // Ignorar assinaturas
      const filteredData = { ...moduleData };
      delete filteredData.assinaturas;
      delete filteredData.data_conclusao;
      delete filteredData.concluido_por;
      
      // Renderizar campos estruturados
      PEA_MODULE_1_STRUCTURE.forEach(field => {
        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
        yPos = addFieldFromDefinition(doc, field, filteredData, yPos);
      });
      
      // Assinaturas
      if (moduleData.assinaturas && moduleData.assinaturas.length > 0) {
        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
        yPos = addSubsectionHeader(doc, 'Assinaturas', yPos);
        
        moduleData.assinaturas.forEach((assinatura: any) => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 10, pageNumber));
          
          const roleLabel = assinatura.role === 'docente_titular' ? 'Docente Titular' : 'Docente Substituto';
          const signDate = formatDateField(assinatura.signed_at);
          
          doc.setFontSize(PDF_STYLES.fonts.small);
          doc.text(`${assinatura.user_name} (${roleLabel})`, 18, yPos);
          yPos += 3.5;
          doc.text(`Data: ${signDate}`, 18, yPos);
          yPos += 5;
        });
        
        if (moduleData.data_conclusao) {
          yPos = addTextField(doc, 'Concluído em', formatDateField(moduleData.data_conclusao), yPos, 18);
          if (moduleData.concluido_por) {
            yPos = addTextField(doc, 'Por', moduleData.concluido_por, yPos, 18);
          }
        }
      }
    });
  }
  
  addFooter(doc, pageNumber);
  
  return doc;
};

// ===========================
// EXPORTAR RAI
// ===========================

export const exportRAIToPDF = (raiData: any): jsPDF => {
  const doc = new jsPDF();
  let pageNumber = 1;
  
  // Header profissional
  addProfessionalHeader(
    doc,
    'SAEE - Sistema de Atendimento Educacional Especializado',
    'RAI - Relatório de Acompanhamento Individualizado'
  );
  
  let yPos = 40;
  
  // Informações do RAI
  yPos = addSectionHeader(doc, 'Informações do RAI', yPos);
  yPos += PDF_SPACING.afterSection;
  
  if (raiData.pea?.pei_discipline?.discipline) {
    yPos = addTextField(doc, 'Disciplina', raiData.pea.pei_discipline.discipline.name, yPos);
  }
  if (raiData.pea?.teacher) {
    yPos = addTextField(doc, 'Docente', raiData.pea.teacher.name, yPos);
  }
  if (raiData.pea?.pei_discipline?.pei?.paee?.student) {
    yPos = addTextField(doc, 'Estudante', raiData.pea.pei_discipline.pei.paee.student.name, yPos);
  }
  if (raiData.periodicidade_avaliacao) {
    yPos = addTextField(doc, 'Periodicidade', raiData.periodicidade_avaliacao, yPos);
  }
  
  yPos += 2;
  
  // Metadados
  ({ yPos, pageNumber } = checkNewPage(doc, yPos, 40, pageNumber));
  yPos = addDocumentMetadata(doc, {
    createdBy: raiData.creator?.name || 'Não informado',
    createdAt: raiData.created_at,
    status: raiData.status,
    updatedAt: raiData.updated_at
  }, yPos);
  
  yPos += PDF_SPACING.betweenModules;
  
  // Mapeamento de níveis de satisfação
  const satisfactionMap: Record<string, string> = {
    'muito_satisfeito': 'Muito satisfeito',
    'satisfeito': 'Satisfeito',
    'insatisfeito': 'Insatisfeito',
    'muito_insatisfeito': 'Muito insatisfeito'
  };
  
  // Conteúdo do RAI
  if (raiData.modules && raiData.modules.length > 0) {
    raiData.modules.forEach((module: any) => {
      ({ yPos, pageNumber } = checkNewPage(doc, yPos, 30, pageNumber));
      
      yPos = addSectionHeader(doc, 'Avaliação', yPos);
      
      const moduleData = module.module_data || {};
      
      // Ignorar assinaturas
      const filteredData = { ...moduleData };
      delete filteredData.assinaturas;
      delete filteredData.data_conclusao;
      delete filteredData.concluido_por;
      
      // Renderizar por seções
      Object.entries(RAI_MODULE_1_SECTIONS).forEach(([sectionTitle, fields]) => {
        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
        
        // Verificar se há dados nesta seção
        const hasData = fields.some(field => {
          const value = filteredData[field.key];
          return value !== undefined && value !== null && value !== '' &&
                 (!Array.isArray(value) || value.length > 0);
        });
        
        if (!hasData) return; // Pular seção vazia
        
        yPos = addSubsectionHeader(doc, sectionTitle, yPos);
        
        fields.forEach(field => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
          
          let value = filteredData[field.key];
          
          // Mapear valores de satisfação
          if (sectionTitle.includes('Satisfação') || sectionTitle.includes('Habilidades')) {
            value = satisfactionMap[value] || value;
          }
          
          if (value !== undefined && value !== null && value !== '') {
            if (field.type === 'textarea') {
              yPos = addTextareaField(doc, field.label, value, yPos);
            } else {
              yPos = addTextField(doc, field.label, value, yPos);
            }
          }
        });
        
        yPos += 2;
      });
      
      // Campos antigos para compatibilidade
      if (filteredData.avancos_gerais) {
        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
        yPos = addTextareaField(doc, 'Avanços Gerais', filteredData.avancos_gerais, yPos);
      }
      if (filteredData.dificuldades_aprendizagem) {
        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
        yPos = addTextareaField(doc, 'Dificuldades de Aprendizagem', filteredData.dificuldades_aprendizagem, yPos);
      }
      if (filteredData.parecer) {
        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
        yPos = addTextareaField(doc, 'Parecer', filteredData.parecer, yPos);
      }
      
      // Assinaturas
      if (moduleData.assinaturas && moduleData.assinaturas.length > 0) {
        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
        yPos = addSubsectionHeader(doc, 'Assinaturas', yPos);
        
        moduleData.assinaturas.forEach((assinatura: any) => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 10, pageNumber));
          
          const roleLabel = assinatura.role === 'docente_titular' ? 'Docente Titular' : 'Docente Substituto';
          const signDate = formatDateField(assinatura.signed_at);
          
          doc.setFontSize(PDF_STYLES.fonts.small);
          doc.text(`${assinatura.user_name} (${roleLabel})`, 18, yPos);
          yPos += 3.5;
          doc.text(`Data: ${signDate}`, 18, yPos);
          yPos += 5;
        });
        
        if (moduleData.data_conclusao) {
          yPos = addTextField(doc, 'Concluído em', formatDateField(moduleData.data_conclusao), yPos, 18);
          if (moduleData.concluido_por) {
            yPos = addTextField(doc, 'Por', moduleData.concluido_por, yPos, 18);
          }
        }
      }
    });
  }
  
  addFooter(doc, pageNumber);
  
  addFooter(doc, pageNumber);
  
  return doc;
};

// ===========================
// RELATÓRIO DE CURSO
// ===========================

export const generateCoursePDF = (courseData: any) => {
  const doc = new jsPDF();
  
  // Header
  addProfessionalHeader(
    doc,
    'SAEE - Sistema de Atendimento Educacional Especializado',
    'Relatório do Curso'
  );
  
  let yPos = 40;
  
  // Informações do Curso
  yPos = addSectionHeader(doc, `Curso: ${courseData.name}`, yPos);
  
  if (courseData.nivel) {
    yPos = addTextField(doc, 'Nível', courseData.nivel, yPos);
  }
  if (courseData.formacao) {
    yPos = addTextField(doc, 'Formação', courseData.formacao, yPos);
  }
  
  yPos += 6;
  
  // Tabela de PEIs
  const tableData: any[] = [];
  
  if (courseData.course_periods && courseData.course_periods.length > 0) {
    courseData.course_periods.forEach((period: any) => {
      if (period.peis && period.peis.length > 0) {
        period.peis.forEach((pei: any) => {
          const studentName = pei.paee?.student?.name || 'N/A';
          const studentIdentifier = pei.paee?.student?.identifier || 'N/A';
          const periodLabel = period.id === 'sem-periodo' 
            ? 'Geral' 
            : `${period.period_number}º ${period.period_type === 'year' ? 'Ano' : 'Período'}`;
          const status = pei.status || 'N/A';
          
          tableData.push([studentName, studentIdentifier, periodLabel, status]);
        });
      }
    });
  }
  
  if (tableData.length > 0) {
    yPos = addSubsectionHeader(doc, 'Planos Educacionais Individualizados (PEIs)', yPos);
    yPos += 2;
    
    autoTable(doc, {
      startY: yPos,
      head: [['Estudante', 'Matrícula', 'Período', 'Status PEI']],
      body: tableData,
      styles: { fontSize: 9 },
      headStyles: { 
        fillColor: [0, 156, 59],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      alternateRowStyles: { fillColor: [245, 245, 245] }
    });
  } else {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Nenhum PEI encontrado neste curso.', 14, yPos);
  }
  
  const fileName = `relatorio-curso-${courseData.name.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.pdf`;
  doc.save(fileName);
};

// ===========================
// RELATÓRIO COMPLETO DO ESTUDANTE
// ===========================

export const exportStudentCompleteReportToPDF = async (reportData: any) => {
  const doc = new jsPDF();
  let pageNumber = 1;
  
  // Header profissional
  addProfessionalHeader(
    doc,
    'SAEE - Sistema de Atendimento Educacional Especializado',
    'Relatório Completo do Estudante'
  );
  
  let yPos = 40;
  
  // Dados do Estudante
  yPos = addSectionHeader(doc, 'Dados do Estudante', yPos);
  
  const student = reportData.paee?.student;
  if (student) {
    yPos = addTextField(doc, 'Nome', student.name || 'N/A', yPos);
    yPos = addTextField(doc, 'Identificador', student.identifier || 'N/A', yPos);
  }
  
  yPos += 4;
  
  // Status do PAEE
  ({ yPos, pageNumber } = checkNewPage(doc, yPos, 30, pageNumber));
  yPos = addSubsectionHeader(doc, 'Status do PAEE', yPos);
  yPos = addTextField(doc, 'Status', reportData.paee?.status || 'N/A', yPos);
  yPos = addDateField(doc, 'Criado em', reportData.paee?.created_at, yPos);
  
  yPos += 6;
  
  // PEIs
  if (reportData.peis && reportData.peis.length > 0) {
    reportData.peis.forEach((pei: any, peiIndex: number) => {
      ({ yPos, pageNumber } = checkNewPage(doc, yPos, 40, pageNumber));
      
      yPos = addSectionHeader(doc, `PEI ${peiIndex + 1}`, yPos);
      
      if (pei.course_period?.course) {
        yPos = addTextField(doc, 'Curso', pei.course_period.course.name, yPos);
      }
      yPos = addTextField(doc, 'Ano Letivo', String(pei.school_year), yPos);
      yPos = addTextField(doc, 'Semestre', pei.school_semester, yPos);
      yPos = addTextField(doc, 'Status', pei.status, yPos);
      
      yPos += 4;
      
      // Disciplinas do PEI
      if (pei.disciplines && pei.disciplines.length > 0) {
        pei.disciplines.forEach((discipline: any) => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 30, pageNumber));
          
          yPos = addSubsectionHeader(doc, `Disciplina: ${discipline.discipline?.name || 'N/A'}`, yPos);
          
          // PEA
          if (discipline.pea && discipline.pea.length > 0) {
            discipline.pea.forEach((pea: any) => {
              yPos = addTextField(doc, 'Status PEA', pea.status, yPos, 18);
              if (pea.teacher) {
                yPos = addTextField(doc, 'Docente', pea.teacher.name, yPos, 18);
              }
              
              // RAIs
              if (pea.rai && pea.rai.length > 0) {
                pea.rai.forEach((rai: any, raiIndex: number) => {
                  ({ yPos, pageNumber } = checkNewPage(doc, yPos, 40, pageNumber));
                  
                  // Título do RAI
                  doc.setFontSize(9.5);
                  doc.setFont('helvetica', 'bold');
                  doc.setTextColor(46, 125, 50);
                  doc.text(`RAI ${raiIndex + 1} - ${discipline.discipline?.name || 'N/A'}`, 22, yPos);
                  yPos += 6;
                  
                  yPos = addTextField(doc, 'Status', rai.status, yPos, 22);
                  yPos = addTextField(doc, 'Periodicidade', rai.periodicidade_avaliacao || 'Não especificada', yPos, 22);
                  yPos = addDateField(doc, 'Criado em', rai.created_at, yPos, 22);
                  
                  yPos += 2;

                  // Renderizar módulos do RAI se existirem
                  if (rai.modules && rai.modules.length > 0) {
                    const raiModule = rai.modules[0];
                    const moduleData = raiModule.module_data || {};

                    // Função auxiliar para mapear níveis de satisfação
                    const mapSatisfactionLevel = (level: string) => {
                      const levels: Record<string, string> = {
                        'muito_satisfeito': 'Muito Satisfeito',
                        'satisfeito': 'Satisfeito',
                        'parcialmente_satisfeito': 'Parcialmente Satisfeito',
                        'insatisfeito': 'Insatisfeito',
                        'nao_se_aplica': 'Não se Aplica'
                      };
                      return levels[level] || level;
                    };

                    // Renderizar cada seção do RAI_MODULE_1_SECTIONS
                    for (const [sectionTitle, fields] of Object.entries(RAI_MODULE_1_SECTIONS)) {
                      // Verificar se há dados nesta seção
                      const hasData = fields.some(field => {
                        const value = moduleData[field.key];
                        return value && value !== '' && (!Array.isArray(value) || value.length > 0);
                      });

                      if (!hasData) continue;

                      ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
                      
                      // Título da seção
                      doc.setFont('helvetica', 'bold');
                      doc.setFontSize(9);
                      doc.setTextColor(59, 130, 246);
                      doc.text(sectionTitle, 24, yPos);
                      yPos += 6;

                      // Renderizar campos da seção
                      fields.forEach(field => {
                        let value = moduleData[field.key];
                        if (!value || value === '') return;

                        // Mapear níveis de satisfação para labels legíveis
                        if (field.key.startsWith('satisfacao_') || field.key.startsWith('habilidade_')) {
                          value = mapSatisfactionLevel(value);
                        }

                        ({ yPos, pageNumber } = checkNewPage(doc, yPos, 12, pageNumber));
                        
                        if (field.type === 'array' && Array.isArray(value)) {
                          yPos = addArrayField(doc, field.label, value, yPos, 26);
                        } else if (field.type === 'textarea') {
                          yPos = addTextareaField(doc, field.label, value, yPos, 26);
                        } else {
                          yPos = addTextField(doc, field.label, value.toString(), yPos, 26);
                        }
                      });

                      yPos += 2;
        }
      }
      
      yPos += PDF_SPACING.betweenModules;
                });
              }
              
              yPos += 2;
            });
          }
        });
      }
      
      yPos += 4;
    });
  }
  
  addFooter(doc, pageNumber);
  
  doc.save(`Relatorio-Completo-${student?.name || 'estudante'}-${Date.now()}.pdf`);
};
