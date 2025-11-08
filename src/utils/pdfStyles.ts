import jsPDF from 'jspdf';

// Constantes de estilo compartilhadas
export const PDF_STYLES = {
  colors: {
    primary: { r: 0, g: 156, b: 59 },        // Verde Brasil
    primaryLight: { r: 240, g: 255, b: 240 }, // Verde claro
    gray: { r: 240, g: 240, b: 240 },         // Cinza claro
    grayBorder: { r: 200, g: 200, b: 200 },   // Cinza para bordas
    grayText: { r: 128, g: 128, b: 128 },     // Cinza texto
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

export const SYSTEM_NAME = 'Sistema SAEE';

/**
 * Adiciona header verde padrão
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
 * Adiciona seção com fundo cinza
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
  
  return yPos + 9; // Retorna posição após a seção
};

/**
 * Adiciona box com borda e fundo colorido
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
 * Adiciona campo de dados (label + valor)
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
 * Adiciona rodapé com número de página
 */
export const addFooter = (doc: jsPDF, pageNumber: number) => {
  doc.setFontSize(PDF_STYLES.fonts.tiny);
  doc.setTextColor(PDF_STYLES.colors.grayText.r, PDF_STYLES.colors.grayText.g, PDF_STYLES.colors.grayText.b);
  doc.text(`Página ${pageNumber}`, PDF_STYLES.spacing.pageWidth / 2, 287, { align: 'center' });
  doc.text(`Gerado pelo ${SYSTEM_NAME}`, PDF_STYLES.spacing.pageWidth / 2, 292, { align: 'center' });
  doc.setTextColor(PDF_STYLES.colors.black.r, PDF_STYLES.colors.black.g, PDF_STYLES.colors.black.b);
};

/**
 * Verifica se precisa de nova página
 */
export const checkNewPage = (
  doc: jsPDF,
  yPos: number,
  requiredSpace: number,
  pageNumber: number
): { yPos: number; pageNumber: number } => {
  if (yPos + requiredSpace > 276) {
    addFooter(doc, pageNumber);
    doc.addPage();
    return { yPos: 20, pageNumber: pageNumber + 1 };
  }
  return { yPos, pageNumber };
};

/**
 * Adiciona separador visual
 */
export const addSeparator = (doc: jsPDF, yPos: number): number => {
  doc.setDrawColor(PDF_STYLES.colors.grayBorder.r, PDF_STYLES.colors.grayBorder.g, PDF_STYLES.colors.grayBorder.b);
  doc.setLineWidth(0.3);
  doc.line(PDF_STYLES.spacing.marginLeft, yPos, PDF_STYLES.spacing.marginRight, yPos);
  return yPos + 4;
};

/**
 * Adiciona header profissional com cores e layout moderno
 */
export const addProfessionalHeader = (
  doc: jsPDF,
  documentType: string,
  documentTitle: string,
  subtitle?: string
): void => {
  // Fundo verde com gradiente simulado
  doc.setFillColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.rect(0, 0, PDF_STYLES.spacing.pageWidth, 35, 'F');
  
  // Linha decorativa no topo
  doc.setFillColor(0, 120, 45);
  doc.rect(0, 0, PDF_STYLES.spacing.pageWidth, 2, 'F');
  
  // Título do tipo de documento
  doc.setTextColor(PDF_STYLES.colors.white.r, PDF_STYLES.colors.white.g, PDF_STYLES.colors.white.b);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(documentType, PDF_STYLES.spacing.pageWidth / 2, 10, { align: 'center' });
  
  // Título principal
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(documentTitle, PDF_STYLES.spacing.pageWidth / 2, 19, { align: 'center' });
  
  // Subtítulo
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(
    subtitle || `Data de geração: ${new Date().toLocaleDateString('pt-BR')}`,
    PDF_STYLES.spacing.pageWidth / 2,
    27,
    { align: 'center' }
  );
  
  // Resetar cor do texto
  doc.setTextColor(PDF_STYLES.colors.black.r, PDF_STYLES.colors.black.g, PDF_STYLES.colors.black.b);
};

/**
 * Adiciona seção com header destacado
 */
export const addSectionHeader = (
  doc: jsPDF,
  title: string,
  yPos: number
): number => {
  doc.setFillColor(PDF_STYLES.colors.gray.r, PDF_STYLES.colors.gray.g, PDF_STYLES.colors.gray.b);
  doc.rect(12, yPos, 186, 8, 'F');
  
  doc.setFillColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.rect(12, yPos, 3, 8, 'F');
  
  doc.setFontSize(PDF_STYLES.fonts.sectionHeader);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text(title, 18, yPos + 5.5);
  
  return yPos + 12;
};

/**
 * Adiciona subseção com título menor
 */
export const addSubsectionHeader = (
  doc: jsPDF,
  title: string,
  yPos: number
): number => {
  doc.setFontSize(PDF_STYLES.fonts.normal);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.text(title, PDF_STYLES.spacing.marginLeft, yPos);
  
  doc.setDrawColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.setLineWidth(0.5);
  const textWidth = doc.getTextWidth(title);
  doc.line(PDF_STYLES.spacing.marginLeft, yPos + 1, PDF_STYLES.spacing.marginLeft + textWidth, yPos + 1);
  
  doc.setTextColor(PDF_STYLES.colors.black.r, PDF_STYLES.colors.black.g, PDF_STYLES.colors.black.b);
  return yPos + 7;
};

/**
 * Adiciona campo de texto simples
 */
export const addTextField = (
  doc: jsPDF,
  label: string,
  value: string,
  yPos: number,
  indent: number = 16
): number => {
  doc.setFontSize(PDF_STYLES.fonts.small);
  doc.setFont('helvetica', 'bold');
  doc.text(`${label}:`, indent, yPos);
  
  doc.setFont('helvetica', 'normal');
  const valueText = value || '-';
  const labelWidth = doc.getTextWidth(`${label}:`);
  const maxWidth = PDF_STYLES.spacing.marginRight - indent - labelWidth - 4;
  const splitText = doc.splitTextToSize(valueText, maxWidth);
  
  if (splitText.length === 1) {
    doc.text(splitText[0], indent + labelWidth + 2, yPos);
    return yPos + PDF_STYLES.spacing.fieldGap + 0.5;
  } else {
    doc.text(splitText, indent + 4, yPos + 3.5);
    return yPos + (splitText.length * 4) + 2;
  }
};

/**
 * Adiciona campo de textarea (multi-linha)
 */
export const addTextareaField = (
  doc: jsPDF,
  label: string,
  value: string,
  yPos: number,
  indent: number = 16
): number => {
  doc.setFontSize(PDF_STYLES.fonts.small);
  doc.setFont('helvetica', 'bold');
  doc.text(`${label}:`, indent, yPos);
  yPos += 5;
  
  doc.setFont('helvetica', 'normal');
  const valueText = value || '-';
  const maxWidth = PDF_STYLES.spacing.marginRight - indent - 6;
  const splitText = doc.splitTextToSize(valueText, maxWidth);
  
  const boxHeight = (splitText.length * 4) + 5;
  doc.setFillColor(250, 250, 250);
  doc.rect(indent, yPos - 2, 186 - indent + 12, boxHeight, 'F');
  
  doc.text(splitText, indent + 2.5, yPos + 1.5);
  return yPos + boxHeight + 3;
};

/**
 * Adiciona campo de array (lista)
 */
export const addArrayField = (
  doc: jsPDF,
  label: string,
  values: string[],
  yPos: number,
  indent: number = 16
): number => {
  doc.setFontSize(PDF_STYLES.fonts.small);
  doc.setFont('helvetica', 'bold');
  doc.text(`${label}:`, indent, yPos);
  yPos += 5;
  
  doc.setFont('helvetica', 'normal');
  if (!values || values.length === 0) {
    doc.text('-', indent + 3, yPos);
    return yPos + 5;
  }
  
  values.forEach(item => {
    doc.text(`• ${item}`, indent + 3, yPos);
    yPos += 4.5;
  });
  
  return yPos + 2;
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
 * Adiciona metadados do documento (criador, datas, etc.)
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
  
  const boxHeight = 8 + (fieldsCount * 5) + 3;
  
  doc.setDrawColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.setLineWidth(0.8);
  doc.rect(12, yPos, 186, boxHeight, 'S');
  
  doc.setFillColor(PDF_STYLES.colors.primaryLight.r, PDF_STYLES.colors.primaryLight.g, PDF_STYLES.colors.primaryLight.b);
  doc.rect(12, yPos, 186, 8, 'F');
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.text('Informações do Documento', 16, yPos + 5.5);
  doc.setTextColor(PDF_STYLES.colors.black.r, PDF_STYLES.colors.black.g, PDF_STYLES.colors.black.b);
  
  let currentY = yPos + 13;
  
  doc.setFontSize(PDF_STYLES.fonts.small);
  doc.setFont('helvetica', 'normal');
  
  if (metadata.createdBy) {
    doc.text(`Criado por: ${metadata.createdBy}`, 16, currentY);
    currentY += 5;
  }
  
  if (metadata.createdAt) {
    doc.text(`Criado em: ${new Date(metadata.createdAt).toLocaleDateString('pt-BR')}`, 16, currentY);
    currentY += 5;
  }
  
  if (metadata.status) {
    doc.text(`Status: ${metadata.status}`, 16, currentY);
    currentY += 5;
  }
  
  if (metadata.updatedAt) {
    doc.text(`Última atualização: ${new Date(metadata.updatedAt).toLocaleDateString('pt-BR')}`, 16, currentY);
    currentY += 5;
  }
  
  return yPos + boxHeight + 5;
};
