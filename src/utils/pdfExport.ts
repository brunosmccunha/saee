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
      
      // Módulo 1: Identificação
      if (module.module_number === 1) {
        PAEE_MODULE_1_STRUCTURE.forEach(field => {
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
          yPos = addFieldFromDefinition(doc, field, filteredData, yPos);
        });
      }
      
      // Módulo 2: Autoconhecimento
      else if (module.module_number === 2) {
        Object.entries(PAEE_MODULE_2_SECTIONS).forEach(([sectionTitle, fields]) => {
          const hasData = fields.some(field => hasValue(filteredData[field.key]));
          
          if (!hasData) return;
          
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
          yPos = addSubsectionHeader(doc, sectionTitle, yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          fields.forEach(field => {
            ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
            yPos = addFieldFromDefinition(doc, field, filteredData, yPos);
          });
          
          yPos += PDF_SPACING.afterSubsection;
        });
      }
      
      // Módulo 3: Perfil Sociocultural (apenas seções com dados)
      else if (module.module_number === 3) {
        Object.entries(PAEE_MODULE_3_SECTIONS).forEach(([sectionTitle, fields]) => {
          const hasData = fields.some(field => hasValue(filteredData[field.key]));
          
          if (!hasData) return; // PULAR SEÇÃO VAZIA
          
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
          yPos = addSubsectionHeader(doc, sectionTitle, yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          fields.forEach(field => {
            ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
            
            // Responsáveis é um array de objetos complexos
            if (field.key === 'responsaveis' && Array.isArray(filteredData.responsaveis)) {
              yPos = renderResponsaveis(doc, filteredData.responsaveis, yPos);
            } else {
              yPos = addFieldFromDefinition(doc, field, filteredData, yPos);
            }
          });
          
          yPos += PDF_SPACING.afterSubsection;
        });
      }
      
      // Módulo 4: Trajetória Escolar (apenas seções com dados)
      else if (module.module_number === 4) {
        Object.entries(PAEE_MODULE_4_SECTIONS).forEach(([sectionTitle, fields]) => {
          const hasData = fields.some(field => hasValue(filteredData[field.key]));
          
          if (!hasData) return; // PULAR SEÇÃO VAZIA
          
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
          yPos = addSubsectionHeader(doc, sectionTitle, yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          fields.forEach(field => {
            ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
            yPos = addFieldFromDefinition(doc, field, filteredData, yPos);
          });
          
          yPos += PDF_SPACING.afterSubsection;
        });
      }
      
      // Módulo 5: Perfil do Estudante
      else if (module.module_number === 5) {
        Object.entries(PAEE_MODULE_5_SECTIONS).forEach(([sectionTitle, fields]) => {
          const hasData = fields.some(field => hasValue(filteredData[field.key]));
          
          if (!hasData) return;
          
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
          yPos = addSubsectionHeader(doc, sectionTitle, yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          fields.forEach(field => {
            ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
            yPos = addFieldFromDefinition(doc, field, filteredData, yPos);
          });
          
          yPos += PDF_SPACING.afterSubsection;
        });
      }
      
      // Módulo 6: Complementação
      else if (module.module_number === 6) {
        Object.entries(PAEE_MODULE_6_SECTIONS).forEach(([sectionTitle, fields]) => {
          const hasData = fields.some(field => hasValue(filteredData[field.key]));
          
          if (!hasData) return;
          
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 20, pageNumber));
          yPos = addSubsectionHeader(doc, sectionTitle, yPos);
          yPos += PDF_SPACING.afterSubsection;
          
          fields.forEach(field => {
            ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
            yPos = addFieldFromDefinition(doc, field, filteredData, yPos);
          });
          
          yPos += PDF_SPACING.afterSubsection;
        });
      }
      
      // Outros módulos: renderizar com formatadores ROBUSTOS
      else {
        Object.entries(filteredData).forEach(([key, value]) => {
          // SEMPRE aplicar hasValue primeiro
          if (!hasValue(value)) return;
          
          ({ yPos, pageNumber } = checkNewPage(doc, yPos, 15, pageNumber));
          
          const label = formatLabel(key);
          
          // ARRAYS: formatar CADA item
          if (Array.isArray(value)) {
            const formattedItems = value
              .map(item => formatTextField(item))
              .filter(item => item !== '-');
            
            if (formattedItems.length === 0) return;
            
            yPos = addArrayField(doc, label, formattedItems, yPos);
          }
          // DATAS: detectar melhor (não só por 'data' no nome)
          else if (key.includes('data') || key.includes('nascimento') || 
                   (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value))) {
            const formattedDate = formatDateField(String(value));
            if (formattedDate !== '-') {
              yPos = addTextField(doc, label, formattedDate, yPos);
            }
          }
          // BOOLEANOS
          else if (typeof value === 'boolean' || value === 'true' || value === 'false') {
            yPos = addTextField(doc, label, formatBooleanField(value), yPos);
          }
          // TEXTOS LONGOS
          else if (typeof value === 'string' && value.length > 100) {
            yPos = addTextareaField(doc, label, formatTextField(value), yPos);
          }
          // TEXTOS CURTOS
          else {
            const formattedValue = formatTextField(value);
            if (formattedValue !== '-') {
              yPos = addTextField(doc, label, formattedValue, yPos);
            }
          }
        });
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
