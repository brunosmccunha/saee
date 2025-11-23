import jsPDF from 'jspdf';
import { formatTextField } from './pdfFieldFormatters';

// Constantes de estilo compartilhadas
export const PDF_STYLES = {
  colors: {
    // Verde profissional suave
    primary: { r: 46, g: 125, b: 50 },
    primaryDark: { r: 27, g: 94, b: 32 },
    primaryLight: { r: 232, g: 245, b: 233 },
    
    // Paleta de grays sofisticada
    gray50: { r: 249, g: 250, b: 251 },
    gray100: { r: 243, g: 244, b: 246 },
    gray200: { r: 229, g: 231, b: 235 },
    gray300: { r: 209, g: 213, b: 219 },
    gray500: { r: 107, g: 114, b: 128 },
    gray700: { r: 55, g: 65, b: 81 },
    
    // Cores de status
    success: { r: 16, g: 185, b: 129 },
    warning: { r: 245, g: 158, b: 11 },
    error: { r: 239, g: 68, b: 68 },
    info: { r: 59, g: 130, b: 246 },
    
    // Legado (manter compatibilidade)
    gray: { r: 240, g: 240, b: 240 },
    grayBorder: { r: 200, g: 200, b: 200 },
    grayText: { r: 128, g: 128, b: 128 },
    white: { r: 255, g: 255, b: 255 },
    black: { r: 0, g: 0, b: 0 }
  },
  fonts: {
    title: 18,
    subtitle: 12,
    sectionHeader: 11,
    normal: 9,
    small: 8.5,
    tiny: 8
  },
  spacing: {
    sectionGap: 8,
    fieldGap: 4.5,
    lineHeight: 4,
    marginLeft: 14,
    marginRight: 196,
    pageWidth: 210,
    pageHeight: 297
  }
};

// Constantes de espaçamento padronizadas para PDFs (valores compactos)
export const PDF_SPACING = {
  afterHeader: 4,
  afterSection: 5,
  afterSubsection: 3,
  afterField: 3.5,
  afterTextarea: 4,
  betweenModules: 7,
  beforeSignatures: 6,
  betweenSignatures: 3
};

export const SYSTEM_NAME = 'Sistema SAEE';

/**
 * Desenha um retângulo com cantos arredondados
 */
export const roundRect = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  style: 'S' | 'F' | 'DF' = 'S'
) => {
  // Limitar o raio para não exceder as dimensões do retângulo
  const r = Math.min(radius, width / 2, height / 2);
  
  // Usar o método nativo do jsPDF para retângulos arredondados
  doc.roundedRect(x, y, width, height, r, r, style);
};

/**
 * Adiciona header verde padrão (legado)
 */
export const addHeader = (
  doc: jsPDF,
  title: string,
  subtitle?: string
) => {
  // Fundo verde
  doc.setFillColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.rect(0, 0, PDF_STYLES.spacing.pageWidth, 30, 'F');
  
  // Título branco
  doc.setTextColor(PDF_STYLES.colors.white.r, PDF_STYLES.colors.white.g, PDF_STYLES.colors.white.b);
  doc.setFontSize(PDF_STYLES.fonts.title);
  doc.setFont('helvetica', 'bold');
  doc.text(title, PDF_STYLES.spacing.pageWidth / 2, 12, { align: 'center' });
  
  // Subtítulo (data de geração)
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(
    subtitle || `Data de geração: ${new Date().toLocaleDateString('pt-BR')}`,
    PDF_STYLES.spacing.pageWidth / 2,
    22,
    { align: 'center' }
  );
  
  // Resetar cor do texto
  doc.setTextColor(PDF_STYLES.colors.black.r, PDF_STYLES.colors.black.g, PDF_STYLES.colors.black.b);
};

/**
 * Adiciona seção com fundo cinza (legado)
 */
export const addSection = (
  doc: jsPDF,
  title: string,
  yPos: number,
  width: number = 186
): number => {
  // Fundo cinza
  doc.setFillColor(PDF_STYLES.colors.gray.r, PDF_STYLES.colors.gray.g, PDF_STYLES.colors.gray.b);
  doc.rect(12, yPos, width, 7, 'F');
  
  // Título
  doc.setFontSize(PDF_STYLES.fonts.sectionHeader);
  doc.setFont('helvetica', 'bold');
  doc.text(title, PDF_STYLES.spacing.marginLeft, yPos + 5);
  
  return yPos + 9;
};

/**
 * Adiciona box com borda e fundo colorido (legado)
 */
export const addBox = (
  doc: jsPDF,
  yPos: number,
  height: number,
  backgroundColor?: { r: number; g: number; b: number },
  borderColor?: { r: number; g: number; b: number }
): number => {
  // Fundo
  if (backgroundColor) {
    doc.setFillColor(backgroundColor.r, backgroundColor.g, backgroundColor.b);
    doc.rect(12, yPos, 186, height, 'F');
  }
  
  // Borda
  if (borderColor) {
    doc.setDrawColor(borderColor.r, borderColor.g, borderColor.b);
    doc.setLineWidth(0.5);
    doc.rect(12, yPos, 186, height);
  }
  
  return yPos + height;
};

/**
 * Adiciona campo de dados (label + valor) - legado
 */
export const addField = (
  doc: jsPDF,
  label: string,
  value: string,
  yPos: number,
  isBold: boolean = false
): number => {
  doc.setFontSize(PDF_STYLES.fonts.normal);
  
  if (isBold) {
    doc.setFont('helvetica', 'bold');
    doc.text(`${label}: ${value}`, PDF_STYLES.spacing.marginLeft, yPos);
    doc.setFont('helvetica', 'normal');
  } else {
    doc.text(`${label}: `, PDF_STYLES.spacing.marginLeft, yPos);
    const labelWidth = doc.getTextWidth(`${label}: `);
    doc.text(value, PDF_STYLES.spacing.marginLeft + labelWidth, yPos);
  }
  
  return yPos + PDF_STYLES.spacing.fieldGap;
};

/**
 * Verifica se precisa de nova página com margem de segurança aumentada
 */
export const checkNewPage = (
  doc: jsPDF,
  yPos: number,
  requiredSpace: number,
  pageNumber: number
): { yPos: number; pageNumber: number } => {
  // Margem de segurança ainda maior para garantir que nada seja cortado
  const safetyMargin = 50;
  if (yPos + requiredSpace + safetyMargin > 280) {
    addFooter(doc, pageNumber);
    doc.addPage();
    return { yPos: 20, pageNumber: pageNumber + 1 };
  }
  return { yPos, pageNumber };
};

/**
 * ============================================================================
 * DESIGN MODERNO E PROFISSIONAL
 * ============================================================================
 */

/**
 * Adiciona header profissional com gradiente visual simulado
 */
export const addProfessionalHeader = (
  doc: jsPDF,
  documentType: string,
  documentTitle: string,
  subtitle?: string
): void => {
  const headerHeight = 32;
  
  // Fundo verde profissional suave
  doc.setFillColor(46, 125, 50);
  doc.rect(0, 0, 210, headerHeight, 'F');
  
  // Linha decorativa superior discreta
  doc.setFillColor(52, 168, 83);
  doc.rect(0, 0, 210, 0.8, 'F');
  
  // Tipo de documento (pequeno, acima do título)
  doc.setTextColor(232, 245, 233);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(documentType, 105, 11, { align: 'center' });
  
  // Título principal (branco)
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text(documentTitle, 105, 19, { align: 'center' });
  
  // Subtítulo
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(232, 245, 233);
  doc.text(
    subtitle || `Gerado em ${new Date().toLocaleDateString('pt-BR')}`,
    105,
    25,
    { align: 'center' }
  );
  
  // Resetar
  doc.setTextColor(0, 0, 0);
};

/**
 * Adiciona seção com card moderno e sombra
 */
export const addSectionHeader = (
  doc: jsPDF,
  title: string,
  yPos: number
): number => {
  // Card com fundo cinza muito claro
  doc.setFillColor(249, 250, 251); // gray-50
  roundRect(doc, 14, yPos, 182, 9, 2, 'F');
  
  // Borda sutil
  doc.setDrawColor(229, 231, 235); // gray-200
  doc.setLineWidth(0.3);
  roundRect(doc, 14, yPos, 182, 9, 2, 'S');
  
  // Accent bar verde suave
  doc.setFillColor(46, 125, 50);
  doc.rect(14, yPos, 3, 9, 'F');
  
  // Título
  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(55, 65, 81); // gray-700
  doc.text(title, 20, yPos + 6);
  
  doc.setTextColor(0, 0, 0);
  return yPos + 13;
};

/**
 * Adiciona subseção com underline elegante
 */
export const addSubsectionHeader = (
  doc: jsPDF,
  title: string,
  yPos: number
): number => {
  // Título verde suave
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(46, 125, 50);
  doc.text(title, 16, yPos);
  
  // Underline sutil
  const textWidth = doc.getTextWidth(title);
  doc.setDrawColor(46, 125, 50);
  doc.setLineWidth(0.8);
  doc.line(16, yPos + 1, 16 + textWidth, yPos + 1);
  
  doc.setTextColor(0, 0, 0);
  return yPos + 7;
};

/**
 * Adiciona campo de texto com label destacado e melhor formatação
 */
export const addTextField = (
  doc: jsPDF,
  label: string,
  value: string,
  yPos: number,
  indent: number = 16
): number => {
  // Pular campos vazios
  if (!value || value === '-' || value === '') return yPos;
  
  doc.setFontSize(8.5);
  
  // Label em cinza com espaço após ":"
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(107, 114, 128);
  doc.text(`${label}: `, indent, yPos); // Espaço após :
  
  // Valor em preto
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  
  const labelWidth = doc.getTextWidth(`${label}: `); // Incluir espaço no cálculo
  const maxWidth = 176 - indent; // Largura disponível
  const splitText = doc.splitTextToSize(value, maxWidth);
  
  if (splitText.length === 1 && labelWidth + doc.getTextWidth(value) < maxWidth) {
    // Cabe na mesma linha
    doc.text(value, indent + labelWidth + 4, yPos); // Aumentar espaço de 2 para 4
    return yPos + PDF_SPACING.afterField;
  } else {
    // Quebrar em nova linha logo abaixo do label
    doc.text(splitText, indent + 2, yPos + 3.2);
    return yPos + (splitText.length * 3.8) + 1.5; // Mais compacto
  }
};

/**
 * Adiciona campo de textarea com estilo de card melhorado
 */
export const addTextareaField = (
  doc: jsPDF,
  label: string,
  value: string,
  yPos: number,
  indent: number = 16
): number => {
  // SEMPRE garantir que é string formatada
  const valueText = formatTextField(value);
  if (valueText === '-' || valueText === '') return yPos;
  
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(107, 114, 128);
  doc.text(`${label}: `, indent, yPos); // Espaço após :
  yPos += 5;
  
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  const maxWidth = 180 - indent;
  const splitText = doc.splitTextToSize(valueText, maxWidth); // Usar valueText formatado
  
  // Limitar linhas por página para evitar cortes
  const maxLinesPerPage = 30;
  const chunks = [];
  for (let i = 0; i < splitText.length; i += maxLinesPerPage) {
    chunks.push(splitText.slice(i, i + maxLinesPerPage));
  }
  
  chunks.forEach((chunk, index) => {
    if (index > 0) {
      // Nova página para continuação
      doc.addPage();
      yPos = 20;
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text(`${label} (continuação):`, indent, yPos);
      yPos += 5;
    }
    
    const boxHeight = (chunk.length * 4.5) + 8; // Padding melhor
    const boxWidth = 182 - indent + 14;
    
    // Box com fundo muito claro e borda sutil
    doc.setFillColor(249, 250, 251); // gray-50
    roundRect(doc, indent, yPos - 2, boxWidth, boxHeight, 2, 'F');
    
    doc.setDrawColor(229, 231, 235); // gray-200
    doc.setLineWidth(0.3);
    roundRect(doc, indent, yPos - 2, boxWidth, boxHeight, 2, 'S');
    
    // Texto com espaçamento melhor
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(chunk, indent + 4, yPos + 2);
    
    yPos += boxHeight + (index < chunks.length - 1 ? 0 : PDF_SPACING.afterTextarea);
  });
  
  return yPos;
};

/**
 * Adiciona campo de array (lista) com formatação melhorada
 */
export const addArrayField = (
  doc: jsPDF,
  label: string,
  values: string[],
  yPos: number,
  indent: number = 16
): number => {
  if (!values || values.length === 0) return yPos;
  
  // GARANTIR que todos são strings formatadas
  const formattedValues = values
    .map(v => {
      if (v === null || v === undefined || v === '') return null;
      return formatTextField(v);
    })
    .filter(v => v !== null && v !== '-');
  
  if (formattedValues.length === 0) return yPos;

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(107, 114, 128);
  doc.text(`${label}: `, indent, yPos); // Espaço após :
  yPos += 5;

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(31, 41, 55);

  const maxWidth = 176 - indent;
  formattedValues.forEach((item, index) => { // Usar formattedValues
    // Verificar espaço antes de cada item
    if (yPos > 268) {
      doc.addPage();
      yPos = 20;
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(107, 114, 128);
      doc.text(`${label} (continuação): `, indent, yPos); // Espaço após :
      yPos += 5;
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(31, 41, 55);
    }
    
    // Bullet verde mais visível
    doc.setFillColor(46, 125, 50);
    doc.circle(indent + 2, yPos - 1.5, 1, 'F');
    
    // Texto com quebra adequada e espaçamento melhor
    const splitText = doc.splitTextToSize(item, maxWidth);
    doc.text(splitText, indent + 5, yPos);
    yPos += (splitText.length * 4.5) + 2; // Mais espaço entre itens
  });

  return yPos + PDF_SPACING.afterField;
};

/**
 * Adiciona campo de data
 */
export const addDateField = (
  doc: jsPDF,
  label: string,
  date: string,
  yPos: number,
  indent: number = 16
): number => {
  const formattedDate = date ? new Date(date).toLocaleDateString('pt-BR') : '-';
  return addTextField(doc, label, formattedDate, yPos, indent);
};

/**
 * Adiciona metadados do documento com design premium
 */
export const addDocumentMetadata = (
  doc: jsPDF,
  metadata: {
    createdBy?: string;
    createdAt?: string;
    status?: string;
    updatedAt?: string;
  },
  yPos: number
): number => {
  const fieldsCount = [
    metadata.createdBy,
    metadata.createdAt,
    metadata.status,
    metadata.updatedAt
  ].filter(Boolean).length;
  
  const boxHeight = 8 + (fieldsCount * 5) + 2;
  
  // Card simples com borda verde suave
  doc.setFillColor(255, 255, 255);
  roundRect(doc, 14, yPos, 182, boxHeight, 2, 'F');
  
  doc.setDrawColor(46, 125, 50);
  doc.setLineWidth(0.5);
  roundRect(doc, 14, yPos, 182, boxHeight, 2, 'S');
  
  // Header com fundo verde claro
  doc.setFillColor(232, 245, 233);
  roundRect(doc, 14, yPos, 182, 8, 2, 'F');
  
  // Título
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(27, 94, 32);
  doc.text('Informações do Documento', 17, yPos + 5.5);
  
  // Metadados
  let currentY = yPos + 13;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  
  if (metadata.createdBy) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(107, 114, 128);
    doc.text('Criado por:', 17, currentY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(metadata.createdBy, 38, currentY);
    currentY += 5;
  }
  
  if (metadata.createdAt) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(107, 114, 128);
    doc.text('Criado em:', 17, currentY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(new Date(metadata.createdAt).toLocaleDateString('pt-BR'), 38, currentY);
    currentY += 5;
  }
  
  if (metadata.status) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(107, 114, 128);
    doc.text('Status:', 17, currentY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(metadata.status, 38, currentY);
    currentY += 5;
  }
  
  if (metadata.updatedAt) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(107, 114, 128);
    doc.text('Atualizado em:', 17, currentY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(new Date(metadata.updatedAt).toLocaleDateString('pt-BR'), 42, currentY);
    currentY += 5;
  }
  
  doc.setTextColor(0, 0, 0);
  return yPos + boxHeight + 5;
};

/**
 * Adiciona separador elegante
 */
export const addSectionDivider = (
  doc: jsPDF,
  yPos: number
): number => {
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.5);
  doc.line(16, yPos, 194, yPos);
  return yPos + 4;
};

export const addSeparator = (doc: jsPDF, yPos: number): number => {
  doc.setDrawColor(229, 231, 235); // gray-200
  doc.setLineWidth(0.3);
  doc.line(16, yPos, 194, yPos);
  return yPos + 4;
};

/**
 * Adiciona rodapé moderno com número de página em círculo
 */
export const addFooter = (doc: jsPDF, pageNumber: number) => {
  // Linha superior discreta
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.3);
  doc.line(14, 283, 196, 283);
  
  // Número da página
  doc.setTextColor(107, 114, 128);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Página ${pageNumber}`, 105, 287, { align: 'center' });
  
  // Nome do sistema
  doc.setFontSize(7.5);
  doc.text(`Gerado pelo ${SYSTEM_NAME}`, 105, 292, { align: 'center' });
  
  doc.setTextColor(0, 0, 0);
};
