import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const SYSTEM_NAME = 'Sistema SAEE';

export const exportPAEEToPDF = async (paeeData: any) => {
  const doc = new jsPDF();
  let pageNumber = 1;
  
  // Função para adicionar rodapé
  const addFooter = () => {
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(`Página ${pageNumber}`, 105, 287, { align: 'center' });
    doc.text(`Gerado pelo ${SYSTEM_NAME}`, 105, 292, { align: 'center' });
    doc.setTextColor(0, 0, 0);
  };
  
  // Header com fundo verde
  doc.setFillColor(0, 156, 59);
  doc.rect(0, 0, 210, 30, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('PAEE - Plano de Atendimento Educacional Especializado', 105, 12, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Data de geração: ${new Date().toLocaleDateString('pt-BR')}`, 105, 22, { align: 'center' });
  
  doc.setTextColor(0, 0, 0);
  
  // Seção "Dados do Estudante" com fundo
  doc.setFillColor(240, 240, 240);
  doc.rect(12, 32, 186, 7, 'F');
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Dados do Estudante', 14, 37);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  let yPos = 43;
  
  if (paeeData.student) {
    doc.text(`Nome: ${paeeData.student.name}`, 14, yPos);
    yPos += 4.5;
    doc.text(`Identificador: ${paeeData.student.identifier || 'N/A'}`, 14, yPos);
    yPos += 4.5;
  }
  
  // Buscar último responsável das assinaturas dos módulos
  let lastSignature = null;
  if (paeeData.modules && paeeData.modules.length > 0) {
    const lastModule = paeeData.modules
      .sort((a: any, b: any) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())[0];
    
    if (lastModule?.module_data?.assinaturas && lastModule.module_data.assinaturas.length > 0) {
      lastSignature = lastModule.module_data.assinaturas[lastModule.module_data.assinaturas.length - 1];
    }
  }
  
  yPos += 2;
  
  // Box com fundo verde claro para status
  doc.setFillColor(240, 255, 240);
  doc.rect(12, yPos - 2, 186, lastSignature ? 20 : 16, 'F');
  doc.setDrawColor(0, 156, 59);
  doc.setLineWidth(0.5);
  doc.rect(12, yPos - 2, 186, lastSignature ? 20 : 16);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 156, 59);
  doc.text('Status do PAEE', 14, yPos + 2);
  doc.setTextColor(0, 0, 0);
  yPos += 7;
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Status: ${paeeData.status}`, 16, yPos);
  yPos += 4.5;
  
  if (paeeData.updated_at) {
    doc.text(`Última atualização: ${new Date(paeeData.updated_at).toLocaleDateString('pt-BR')}`, 16, yPos);
    yPos += 4.5;
  }
  
  if (lastSignature) {
    doc.text(`Último responsável: ${lastSignature.user_name}`, 16, yPos);
    yPos += 4.5;
  }
  
  yPos += 4;
  
  // Modules - Ordenados por module_number
  if (paeeData.modules && paeeData.modules.length > 0) {
    // Seção "Módulos Preenchidos" com fundo
    doc.setFillColor(240, 240, 240);
    doc.rect(12, yPos - 2, 186, 7, 'F');
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Módulos Preenchidos', 14, yPos + 3);
    yPos += 9;
    
    // Ordenar módulos por module_number
    const sortedModules = [...paeeData.modules].sort((a, b) => 
      a.module_number - b.module_number
    );
    
    sortedModules.forEach((module: any, index: number) => {
      // Separador visual antes de cada módulo (exceto o primeiro)
      if (index > 0) {
        if (yPos > 276) {
          doc.addPage();
          addFooter();
          pageNumber++;
          yPos = 20;
        }
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.3);
        doc.line(14, yPos, 196, yPos);
        yPos += 4;
      }
      
      if (yPos > 276) {
        doc.addPage();
        addFooter();
        pageNumber++;
        yPos = 20;
      }
      
      // Caixa ao redor do título do módulo
      doc.setDrawColor(0, 156, 59);
      doc.setLineWidth(0.7);
      doc.rect(12, yPos - 2, 186, 7);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 156, 59);
      doc.text(`Módulo ${module.module_number}`, 14, yPos + 3);
      doc.setTextColor(0, 0, 0);
      yPos += 10;
      
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      
      const moduleData = module.module_data || {};
      
      // Ignorar campos de assinaturas e conclusão aqui
      const fieldsToDisplay = Object.entries(moduleData).filter(
        ([key]) => !['assinaturas', 'data_conclusao', 'concluido_por'].includes(key)
      );
      
      fieldsToDisplay.forEach(([key, value]) => {
        if (yPos > 278) {
          doc.addPage();
          addFooter();
          pageNumber++;
          yPos = 20;
        }
        
        // Título do campo em negrito
        const formattedKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        doc.setFont('helvetica', 'bold');
        doc.text(`${formattedKey}:`, 16, yPos);
        yPos += 4;
        
        // Valor do campo normal, com indentação
        doc.setFont('helvetica', 'normal');
        const valueText = Array.isArray(value) ? value.join(', ') : String(value);
        const splitText = doc.splitTextToSize(valueText, 176);
        doc.text(splitText, 20, yPos);
        yPos += splitText.length * 4 + 2;
      });
      
      // Informações de conclusão e assinaturas
      if (moduleData.data_conclusao) {
        if (yPos > 270) {
          doc.addPage();
          addFooter();
          pageNumber++;
          yPos = 20;
        }
        
        // Separador visual
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.3);
        doc.line(14, yPos, 196, yPos);
        yPos += 4;
        
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('Informações de Conclusão:', 16, yPos);
        yPos += 5;
        
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'normal');
        doc.text(`Data de conclusão: ${new Date(moduleData.data_conclusao).toLocaleDateString('pt-BR')}`, 16, yPos);
        yPos += 4;
        
        if (moduleData.concluido_por) {
          doc.text(`Concluído por: ${moduleData.concluido_por}`, 16, yPos);
          yPos += 4;
        }
      }
      
      // Assinaturas (formato compacto)
      if (moduleData.assinaturas && moduleData.assinaturas.length > 0) {
        if (yPos > 268) {
          doc.addPage();
          addFooter();
          pageNumber++;
          yPos = 20;
        }
        
        yPos += 2;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('Assinaturas:', 16, yPos);
        yPos += 5;
        
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'normal');
        
        moduleData.assinaturas.forEach((assinatura: any, idx: number) => {
          if (yPos > 278) {
            doc.addPage();
            addFooter();
            pageNumber++;
            yPos = 20;
          }
          
          doc.setFont('helvetica', 'bold');
          doc.text(`${idx + 1}. ${assinatura.user_name}`, 18, yPos);
          doc.setFont('helvetica', 'normal');
          doc.text(` - ${new Date(assinatura.signed_at).toLocaleDateString('pt-BR')}`, 70, yPos);
          yPos += 4;
        });
      }
      
      yPos += 4;
    });
    
    // Seção de Conclusão/Resumo
    if (yPos > 235) {
      doc.addPage();
      addFooter();
      pageNumber++;
      yPos = 20;
    } else {
      yPos += 8;
    }
    
    // Box final com borda verde
    doc.setDrawColor(0, 156, 59);
    doc.setLineWidth(0.8);
    doc.rect(12, yPos, 186, 40);
    
    doc.setFillColor(240, 255, 240);
    doc.rect(12, yPos, 186, 9, 'F');
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 156, 59);
    doc.text('Informações do Documento', 14, yPos + 6);
    doc.setTextColor(0, 0, 0);
    yPos += 13;
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    
    doc.text(`Total de módulos preenchidos: ${sortedModules.length}`, 16, yPos);
    yPos += 5;
    doc.text(`Status atual: ${paeeData.status}`, 16, yPos);
    yPos += 5;
    doc.text(`Criado em: ${new Date(paeeData.created_at).toLocaleDateString('pt-BR')}`, 16, yPos);
    yPos += 5;
    
    if (paeeData.updated_at) {
      doc.text(`Última atualização: ${new Date(paeeData.updated_at).toLocaleDateString('pt-BR')}`, 16, yPos);
      yPos += 5;
    }
    
    if (lastSignature) {
      doc.text(`Último responsável: ${lastSignature.user_name}`, 16, yPos);
    }
  }
  
  // Adicionar rodapé na última página
  addFooter();
  
  doc.save(`PAEE_${paeeData.student?.name || 'documento'}_${Date.now()}.pdf`);
};

export const exportPEIToPDF = async (peiData: any) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('PEI - Plano Educacional Individualizado', 14, 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Data de geração: ${new Date().toLocaleDateString('pt-BR')}`, 14, 28);
  
  let yPos = 38;
  
  // PEI info
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Informações do PEI', 14, yPos);
  yPos += 8;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  if (peiData.paee?.student) {
    doc.text(`Estudante: ${peiData.paee.student.name}`, 14, yPos);
    yPos += 6;
  }
  
  if (peiData.course) {
    doc.text(`Curso: ${peiData.course.name}`, 14, yPos);
    yPos += 6;
  }
  
  doc.text(`Ano Letivo: ${peiData.school_year}`, 14, yPos);
  yPos += 6;
  doc.text(`Semestre: ${peiData.school_semester}`, 14, yPos);
  yPos += 6;
  doc.text(`Status: ${peiData.status}`, 14, yPos);
  yPos += 6;
  doc.text(`Criado em: ${new Date(peiData.created_at).toLocaleDateString('pt-BR')}`, 14, yPos);
  yPos += 6;
  
  if (peiData.updated_at) {
    doc.text(`Última atualização: ${new Date(peiData.updated_at).toLocaleDateString('pt-BR')}`, 14, yPos);
    yPos += 6;
  }
  
  yPos += 4;
  
  // Modules
  if (peiData.modules && peiData.modules.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Módulos do PEI', 14, yPos);
    yPos += 8;
    
    peiData.modules.forEach((module: any) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`Módulo ${module.module_number}`, 14, yPos);
      yPos += 6;
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      
      const moduleData = module.module_data || {};
      Object.entries(moduleData).forEach(([key, value]) => {
        if (key === 'assinaturas' || key === 'data_conclusao' || key === 'concluido_por') return;
        
        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }
        
        const formattedKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        const text = `${formattedKey}: ${Array.isArray(value) ? value.join(', ') : value}`;
        const splitText = doc.splitTextToSize(text, 180);
        doc.text(splitText, 14, yPos);
        yPos += splitText.length * 5;
      });
      
      // Assinaturas ao final do módulo
      if (moduleData.assinaturas && moduleData.assinaturas.length > 0) {
        if (yPos > 240) {
          doc.addPage();
          yPos = 20;
        }
        
        yPos += 6;
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Assinaturas:', 14, yPos);
        yPos += 6;
        
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        
        moduleData.assinaturas.forEach((assinatura: any) => {
          const roleLabel = 'Coordenador';
          const signDate = new Date(assinatura.signed_at).toLocaleDateString('pt-BR');
          
          doc.text(`${assinatura.user_name} (${roleLabel})`, 14, yPos);
          yPos += 4;
          doc.text(`Data: ${signDate}`, 14, yPos);
          yPos += 4;
          doc.line(14, yPos, 100, yPos);
          yPos += 8;
        });
        
        if (moduleData.data_conclusao) {
          const conclusionDate = new Date(moduleData.data_conclusao).toLocaleDateString('pt-BR');
          doc.text(`Concluído em: ${conclusionDate}`, 14, yPos);
          yPos += 4;
          doc.text(`Por: ${moduleData.concluido_por}`, 14, yPos);
          yPos += 6;
        }
      }
      
      yPos += 4;
    });
  }
  
  // Disciplines
  if (peiData.disciplines && peiData.disciplines.length > 0) {
    if (yPos > 240) {
      doc.addPage();
      yPos = 20;
    }
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Disciplinas', 14, yPos);
    yPos += 8;
    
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
      headStyles: { fillColor: [15, 130, 69] }
    });
  }
  
  doc.save(`PEI_${peiData.paee?.student?.name || 'documento'}_${Date.now()}.pdf`);
};

export const exportPEAToPDF = async (peaData: any) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('PEA - Plano de Ensino Adaptado', 14, 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Data de geração: ${new Date().toLocaleDateString('pt-BR')}`, 14, 28);
  
  let yPos = 38;
  
  // PEA info
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Informações do PEA', 14, yPos);
  yPos += 8;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  if (peaData.pei_discipline?.discipline) {
    doc.text(`Disciplina: ${peaData.pei_discipline.discipline.name}`, 14, yPos);
    yPos += 6;
  }
  
  if (peaData.teacher) {
    doc.text(`Docente: ${peaData.teacher.name}`, 14, yPos);
    yPos += 6;
  }
  
  if (peaData.pei_discipline?.pei?.paee?.student) {
    doc.text(`Estudante: ${peaData.pei_discipline.pei.paee.student.name}`, 14, yPos);
    yPos += 6;
  }
  
  doc.text(`Status: ${peaData.status}`, 14, yPos);
  yPos += 6;
  
  if (peaData.periodicidade_avaliacao) {
    doc.text(`Periodicidade de Avaliação: ${peaData.periodicidade_avaliacao}`, 14, yPos);
    yPos += 6;
  }
  
  if (peaData.prazo_conclusao) {
    doc.text(`Prazo de Conclusão: ${new Date(peaData.prazo_conclusao).toLocaleDateString('pt-BR')}`, 14, yPos);
    yPos += 6;
  }
  
  doc.text(`Criado em: ${new Date(peaData.created_at).toLocaleDateString('pt-BR')}`, 14, yPos);
  yPos += 6;
  
  if (peaData.updated_at) {
    doc.text(`Última atualização: ${new Date(peaData.updated_at).toLocaleDateString('pt-BR')}`, 14, yPos);
    yPos += 6;
  }
  
  yPos += 6;
  
  // Modules
  if (peaData.modules && peaData.modules.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Conteúdo do PEA', 14, yPos);
    yPos += 8;
    
    peaData.modules.forEach((module: any) => {
      const moduleData = module.module_data || {};
      
      if (moduleData.objetivo_geral) {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Objetivo Geral:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.objetivo_geral, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      if (moduleData.objetivos_especificos) {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Objetivos Específicos:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.objetivos_especificos, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      if (moduleData.conteudos_programaticos) {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Conteúdos Programáticos:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.conteudos_programaticos, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      if (moduleData.metodologia) {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Metodologia:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.metodologia, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      if (moduleData.avaliacao) {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Avaliação:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.avaliacao, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      // Assinaturas
      if (moduleData.assinaturas && moduleData.assinaturas.length > 0) {
        if (yPos > 230) {
          doc.addPage();
          yPos = 20;
        }
        
        yPos += 6;
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Assinaturas:', 14, yPos);
        yPos += 6;
        
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        
        moduleData.assinaturas.forEach((assinatura: any) => {
          const roleLabel = assinatura.role === 'docente_titular' ? 'Docente Titular' : 'Docente Substituto';
          const signDate = new Date(assinatura.signed_at).toLocaleDateString('pt-BR');
          
          doc.text(`${assinatura.user_name} (${roleLabel})`, 14, yPos);
          yPos += 4;
          doc.text(`Data: ${signDate}`, 14, yPos);
          yPos += 4;
          doc.line(14, yPos, 100, yPos);
          yPos += 8;
        });
        
        if (moduleData.data_conclusao) {
          const conclusionDate = new Date(moduleData.data_conclusao).toLocaleDateString('pt-BR');
          doc.text(`Concluído em: ${conclusionDate}`, 14, yPos);
          yPos += 4;
          doc.text(`Por: ${moduleData.concluido_por}`, 14, yPos);
        }
      }
    });
  }
  
  doc.save(`PEA_${peaData.pei_discipline?.discipline?.name || 'documento'}_${Date.now()}.pdf`);
};

export const exportRAIToPDF = async (raiData: any) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('RAI - Relatório de Acompanhamento Individualizado', 14, 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Data de geração: ${new Date().toLocaleDateString('pt-BR')}`, 14, 28);
  
  let yPos = 38;
  
  // RAI info
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Informações do RAI', 14, yPos);
  yPos += 8;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  if (raiData.pea?.pei_discipline?.discipline) {
    doc.text(`Disciplina: ${raiData.pea.pei_discipline.discipline.name}`, 14, yPos);
    yPos += 6;
  }
  
  if (raiData.pea?.teacher) {
    doc.text(`Docente: ${raiData.pea.teacher.name}`, 14, yPos);
    yPos += 6;
  }
  
  if (raiData.pea?.pei_discipline?.pei?.paee?.student) {
    doc.text(`Estudante: ${raiData.pea.pei_discipline.pei.paee.student.name}`, 14, yPos);
    yPos += 6;
  }
  
  doc.text(`Status: ${raiData.status}`, 14, yPos);
  yPos += 6;
  
  if (raiData.periodicidade_avaliacao) {
    doc.text(`Periodicidade: ${raiData.periodicidade_avaliacao}`, 14, yPos);
    yPos += 6;
  }
  
  doc.text(`Criado em: ${new Date(raiData.created_at).toLocaleDateString('pt-BR')}`, 14, yPos);
  yPos += 6;
  
  if (raiData.updated_at) {
    doc.text(`Última atualização: ${new Date(raiData.updated_at).toLocaleDateString('pt-BR')}`, 14, yPos);
    yPos += 6;
  }
  
  yPos += 6;
  
  // Modules
  if (raiData.modules && raiData.modules.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Avaliação', 14, yPos);
    yPos += 8;
    
    raiData.modules.forEach((module: any) => {
      const moduleData = module.module_data || {};
      
      // Novos campos de satisfação
      const satisfactionMap: any = {
        'muito_satisfeito': 'Muito satisfeito',
        'satisfeito': 'Satisfeito',
        'insatisfeito': 'Insatisfeito',
        'muito_insatisfeito': 'Muito insatisfeito'
      };
      
      if (moduleData.satisfacao_objetivos || moduleData.satisfacao_metodologia || moduleData.satisfacao_recursos) {
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Níveis de Satisfação da Aplicação do PEI:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        
        if (moduleData.satisfacao_objetivos) {
          doc.text(`Alcance dos objetivos: ${satisfactionMap[moduleData.satisfacao_objetivos] || moduleData.satisfacao_objetivos}`, 14, yPos);
          yPos += 5;
        }
        if (moduleData.satisfacao_metodologia) {
          doc.text(`Metodologia: ${satisfactionMap[moduleData.satisfacao_metodologia] || moduleData.satisfacao_metodologia}`, 14, yPos);
          yPos += 5;
        }
        if (moduleData.satisfacao_recursos) {
          doc.text(`Recursos didáticos: ${satisfactionMap[moduleData.satisfacao_recursos] || moduleData.satisfacao_recursos}`, 14, yPos);
          yPos += 8;
        }
      }
      
      if (moduleData.relato_avancos) {
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Relato dos Avanços:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.relato_avancos, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      if (moduleData.relato_dificuldades) {
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Relato das Dificuldades:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.relato_dificuldades, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      // Habilidades cognitivas/socioemocionais
      const habilidades = [
        { key: 'habilidade_atencao', label: 'Atenção/concentração' },
        { key: 'habilidade_criatividade', label: 'Criatividade' },
        { key: 'habilidade_organizacao', label: 'Organização' },
        { key: 'habilidade_autonomia', label: 'Autonomia' },
        { key: 'habilidade_proatividade', label: 'Proatividade' },
        { key: 'habilidade_frustracao', label: 'Frustração' },
        { key: 'habilidade_empatia', label: 'Empatia' },
        { key: 'habilidade_autoestima', label: 'Autoestima' },
        { key: 'habilidade_etica', label: 'Ética' }
      ];
      
      const hasHabilidades = habilidades.some(h => moduleData[h.key]);
      if (hasHabilidades) {
        if (yPos > 230) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Habilidades Cognitivas/Socioemocionais:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        
        habilidades.forEach(h => {
          if (moduleData[h.key]) {
            doc.text(`${h.label}: ${satisfactionMap[moduleData[h.key]] || moduleData[h.key]}`, 14, yPos);
            yPos += 5;
          }
        });
        yPos += 4;
      }
      
      if (moduleData.consideracoes_finais) {
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Considerações Finais:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.consideracoes_finais, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      // Campos antigos (compatibilidade)
      if (moduleData.avancos_gerais) {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Avanços Gerais:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.avancos_gerais, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      if (moduleData.dificuldades_aprendizagem) {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Dificuldades de Aprendizagem:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.dificuldades_aprendizagem, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      if (moduleData.parecer) {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Parecer:', 14, yPos);
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const text = doc.splitTextToSize(moduleData.parecer, 180);
        doc.text(text, 14, yPos);
        yPos += text.length * 5 + 4;
      }
      
      // Assinaturas
      if (moduleData.assinaturas && moduleData.assinaturas.length > 0) {
        if (yPos > 230) {
          doc.addPage();
          yPos = 20;
        }
        
        yPos += 6;
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Assinaturas:', 14, yPos);
        yPos += 6;
        
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        
        moduleData.assinaturas.forEach((assinatura: any) => {
          const roleLabel = assinatura.role === 'docente_titular' ? 'Docente Titular' : 'Docente Substituto';
          const signDate = new Date(assinatura.signed_at).toLocaleDateString('pt-BR');
          
          doc.text(`${assinatura.user_name} (${roleLabel})`, 14, yPos);
          yPos += 4;
          doc.text(`Data: ${signDate}`, 14, yPos);
          yPos += 4;
          doc.line(14, yPos, 100, yPos);
          yPos += 8;
        });
        
        if (moduleData.data_conclusao) {
          const conclusionDate = new Date(moduleData.data_conclusao).toLocaleDateString('pt-BR');
          doc.text(`Concluído em: ${conclusionDate}`, 14, yPos);
          yPos += 4;
          doc.text(`Por: ${moduleData.concluido_por}`, 14, yPos);
        }
      }
    });
  }
  
  doc.save(`RAI_${raiData.pea?.pei_discipline?.discipline?.name || 'documento'}_${Date.now()}.pdf`);
};

export const generateCoursePDF = (courseData: any) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Relatório do Curso', 14, 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Data de geração: ${new Date().toLocaleDateString('pt-BR')}`, 14, 28);
  
  let yPos = 38;
  
  // Course info
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`Curso: ${courseData.name}`, 14, yPos);
  yPos += 8;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  if (courseData.nivel) {
    doc.text(`Nível: ${courseData.nivel}`, 14, yPos);
    yPos += 6;
  }
  
  if (courseData.formacao) {
    doc.text(`Formação: ${courseData.formacao}`, 14, yPos);
    yPos += 6;
  }
  
  yPos += 6;
  
  // Prepare table data - students grouped by period
  const tableData: any[] = [];
  
  if (courseData.course_periods && courseData.course_periods.length > 0) {
    courseData.course_periods.forEach((period: any) => {
      if (period.peis && period.peis.length > 0) {
        period.peis.forEach((pei: any) => {
          const studentName = pei.paee?.student?.name || 'N/A';
          const studentIdentifier = pei.paee?.student?.identifier || 'N/A';
          
          // Tratar período "sem período específico"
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
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Planos Educacionais Individualizados (PEIs)', 14, yPos);
    yPos += 8;
    
    autoTable(doc, {
      startY: yPos,
      head: [['Estudante', 'Matrícula', 'Período', 'Status PEI']],
      body: tableData,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [15, 130, 69] },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      margin: { top: 10 }
    });
  } else {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Nenhum PEI encontrado neste curso.', 14, yPos);
  }
  
  // Save
  const fileName = `relatorio-curso-${courseData.name.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.pdf`;
  doc.save(fileName);
};

export const exportStudentCompleteReportToPDF = async (reportData: any) => {
  const doc = new jsPDF();
  
  // Header com fundo azul
  doc.setFillColor(41, 128, 185);
  doc.rect(0, 0, 210, 35, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Relatório Completo do Estudante', 105, 15, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Data de geração: ${new Date().toLocaleDateString('pt-BR')}`, 105, 25, { align: 'center' });
  
  doc.setTextColor(0, 0, 0);
  let yPos = 45;
  
  // ========== SEÇÃO 1: Dados do Estudante ==========
  doc.setFillColor(240, 240, 240);
  doc.rect(12, yPos - 3, 186, 8, 'F');
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Dados do Estudante', 14, yPos + 3);
  yPos += 12;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  const student = reportData.paee?.student;
  if (student) {
    doc.text(`Nome: ${student.name || 'N/A'}`, 14, yPos);
    yPos += 6;
    doc.text(`Matrícula: ${student.identifier || 'N/A'}`, 14, yPos);
    yPos += 6;
  }
  
  doc.text(`Status PAEE: ${reportData.paee?.status || 'N/A'}`, 14, yPos);
  yPos += 6;
  doc.text(`Data de criação: ${new Date(reportData.paee?.created_at).toLocaleDateString('pt-BR')}`, 14, yPos);
  yPos += 12;
  
  // ========== SEÇÃO 2: PEIs do Estudante ==========
  if (reportData.peis && reportData.peis.length > 0) {
    doc.setFillColor(240, 240, 240);
    doc.rect(12, yPos - 3, 186, 8, 'F');
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Total de PEIs: ${reportData.peis.length}`, 14, yPos + 3);
    yPos += 12;
    
    // Iterar por cada PEI
    reportData.peis.forEach((pei: any, peiIndex: number) => {
      if (yPos > 260) {
        doc.addPage();
        yPos = 20;
      }
      
      // Separador visual
      if (peiIndex > 0) {
        doc.setDrawColor(100, 100, 100);
        doc.setLineWidth(0.5);
        doc.line(14, yPos, 196, yPos);
        yPos += 6;
      }
      
      // Título do PEI com borda
      doc.setDrawColor(41, 128, 185);
      doc.setLineWidth(0.8);
      doc.rect(12, yPos - 2, 186, 8);
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(41, 128, 185);
      doc.text(`PEI ${peiIndex + 1} - ${pei.school_semester || 'N/A'}`, 14, yPos + 3);
      doc.setTextColor(0, 0, 0);
      yPos += 12;
      
      // Dados do PEI
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      
      const courseName = pei.course_period?.course?.name || 'N/A';
      const periodLabel = pei.course_period 
        ? `${pei.course_period.period_number}º ${pei.course_period.period_type === 'year' ? 'Ano' : 'Período'}`
        : 'N/A';
      
      doc.text(`Curso: ${courseName}`, 16, yPos);
      yPos += 5;
      doc.text(`Período: ${periodLabel}`, 16, yPos);
      yPos += 5;
      doc.text(`Status: ${pei.status}`, 16, yPos);
      yPos += 5;
      doc.text(`Turno: ${pei.turno || 'N/A'}`, 16, yPos);
      yPos += 8;
      
      // Disciplinas do PEI
      if (pei.disciplines && pei.disciplines.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.text(`Disciplinas (${pei.disciplines.length}):`, 16, yPos);
        yPos += 6;
        doc.setFont('helvetica', 'normal');
        
        pei.disciplines.forEach((disc: any, discIndex: number) => {
          if (yPos > 270) {
            doc.addPage();
            yPos = 20;
          }
          
          const disciplineName = disc.discipline?.name || 'N/A';
          doc.setFont('helvetica', 'bold');
          doc.text(`  ${discIndex + 1}. ${disciplineName}`, 18, yPos);
          yPos += 5;
          
          // Período
          doc.setFont('helvetica', 'normal');
          const periodText = pei.course_period 
            ? `${pei.course_period.period_number}º ${pei.course_period.period_type === 'year' ? 'Ano' : 'Período'}`
            : 'Período não identificado';
          doc.text(`     Período: ${periodText}`, 18, yPos);
          yPos += 5;
          
          // Adaptação
          if (disc.needs_adaptation) {
            doc.setTextColor(0, 156, 59);
            doc.text('     ✓ Necessita adaptação', 18, yPos);
            doc.setTextColor(0, 0, 0);
            yPos += 5;
            
            if (disc.justification) {
              const justificationLines = doc.splitTextToSize(`     Justificativa: ${disc.justification}`, 170);
              justificationLines.forEach((line: string) => {
                if (yPos > 270) {
                  doc.addPage();
                  yPos = 20;
                }
                doc.text(line, 18, yPos);
                yPos += 4;
              });
            }
          } else {
            doc.setTextColor(128, 128, 128);
            doc.text('     ✗ Não necessita adaptação', 18, yPos);
            doc.setTextColor(0, 0, 0);
            yPos += 5;
          }
          
          // PEAs da disciplina
          if (disc.pea && disc.pea.length > 0) {
            disc.pea.forEach((pea: any) => {
              if (yPos > 270) {
                doc.addPage();
                yPos = 20;
              }
              
              const teacherName = pea.teacher?.name || 'Docente não identificado';
              doc.text(`     PEA: ${teacherName} - ${pea.status}`, 20, yPos);
              yPos += 5;
              
              // RAIs do PEA
              if (pea.rai && pea.rai.length > 0) {
                pea.rai.forEach((rai: any) => {
                  if (yPos > 270) {
                    doc.addPage();
                    yPos = 20;
                  }
                  doc.text(`       RAI: ${rai.status}`, 22, yPos);
                  yPos += 5;
                });
              }
            });
          }
        });
      }
      
      yPos += 6;
    });
  } else {
    doc.setFontSize(10);
    doc.text('Nenhum PEI encontrado para este estudante.', 14, yPos);
  }
  
  // Salvar
  const fileName = `relatorio-completo-${reportData.paee?.student?.name?.replace(/\s+/g, '-').toLowerCase() || 'estudante'}-${Date.now()}.pdf`;
  doc.save(fileName);
};
