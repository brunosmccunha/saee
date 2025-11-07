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
  pageNumber: number,
  addFooterFn: (pageNum: number) => void
): { yPos: number; pageNumber: number } => {
  if (yPos + requiredSpace > 276) {
    doc.addPage();
    addFooterFn(pageNumber);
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
