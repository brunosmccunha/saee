import jsPDF from 'jspdf';

// Constantes de estilo compartilhadas
export const PDF_STYLES = {
  colors: {
    // Verde principal mais vibrante
    primary: { r: 0, g: 156, b: 59 },
    primaryDark: { r: 0, g: 120, b: 45 },
    primaryLight: { r: 230, g: 247, b: 237 },
    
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
  // Limitar o raio ao menor valor entre o raio solicitado e metade da menor dimensão
  const r = Math.min(radius, width / 2, height / 2);
  
  // Desenhar o caminho do retângulo arredondado
  doc.lines(
    [
      [width - 2 * r, 0],
      [r, r, width - r, r],
      [0, height - 2 * r],
      [r, r, r, height - r],
      [-(width - 2 * r), 0],
      [r, r, r, height - r],
      [0, -(height - 2 * r)],
      [r, r, r, r]
    ],
    x + r,
    y,
    [1, 1],
    style,
    true
  );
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
  const headerHeight = 40;
  
  // Simular gradiente com múltiplas camadas
  const gradientSteps = 8;
  for (let i = 0; i < gradientSteps; i++) {
    const greenValue = 156 - (i * 8);
    doc.setFillColor(0, greenValue, 59);
    doc.rect(0, i * (headerHeight / gradientSteps), 210, headerHeight / gradientSteps, 'F');
  }
  
  // Linha decorativa superior brilhante
  doc.setFillColor(0, 200, 80);
  doc.rect(0, 0, 210, 1.5, 'F');
  
  // Linha decorativa inferior
  doc.setFillColor(0, 100, 40);
  doc.rect(0, headerHeight - 1, 210, 1, 'F');
  
  // Badge do tipo de documento com canto arredondado
  const badgeWidth = 60;
  const badgeHeight = 8;
  const badgeX = 105 - badgeWidth / 2;
  doc.setFillColor(255, 255, 255, 0.2);
  roundRect(doc, badgeX, 5, badgeWidth, badgeHeight, 2, 'F');
  
  // Texto do badge
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(documentType, 105, 10, { align: 'center' });
  
  // Título principal com sombra simulada
  doc.setTextColor(0, 80, 30);
  doc.setFontSize(18);
  doc.text(documentTitle, 105.5, 23.5, { align: 'center' });
  
  doc.setTextColor(255, 255, 255);
  doc.text(documentTitle, 105, 23, { align: 'center' });
  
  // Subtítulo
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(230, 250, 240);
  doc.text(
    subtitle || `Gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`,
    105,
    31,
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
  // Sombra do card (simulada com offset)
  doc.setFillColor(220, 220, 220);
  roundRect(doc, 13, yPos + 1, 186, 10, 2, 'F');
  
  // Card principal
  doc.setFillColor(PDF_STYLES.colors.gray100.r, PDF_STYLES.colors.gray100.g, PDF_STYLES.colors.gray100.b);
  roundRect(doc, 12, yPos, 186, 10, 2, 'F');
  
  // Accent bar verde à esquerda
  doc.setFillColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  roundRect(doc, 12, yPos, 4, 10, 2, 'F');
  
  // Ícone decorativo
  doc.setFillColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.circle(19, yPos + 5, 1.5, 'F');
  
  // Título
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(PDF_STYLES.colors.gray700.r, PDF_STYLES.colors.gray700.g, PDF_STYLES.colors.gray700.b);
  doc.text(title, 23, yPos + 6.5);
  
  doc.setTextColor(0, 0, 0);
  return yPos + 14;
};

/**
 * Adiciona subseção com underline elegante
 */
export const addSubsectionHeader = (
  doc: jsPDF,
  title: string,
  yPos: number
): number => {
  // Título
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.text(title, 16, yPos);
  
  // Underline principal
  const textWidth = doc.getTextWidth(title);
  doc.setDrawColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.setLineWidth(1.2);
  doc.line(16, yPos + 1.5, 16 + textWidth, yPos + 1.5);
  
  // Linha decorativa sutil
  doc.setDrawColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.setLineWidth(0.3);
  doc.line(16, yPos + 2.5, 16 + textWidth + 20, yPos + 2.5);
  
  doc.setTextColor(0, 0, 0);
  return yPos + 8;
};

/**
 * Adiciona campo de texto com label destacado
 */
export const addTextField = (
  doc: jsPDF,
  label: string,
  value: string,
  yPos: number,
  indent: number = 16
): number => {
  doc.setFontSize(8.5);
  
  // Label com cor destacada
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(PDF_STYLES.colors.gray500.r, PDF_STYLES.colors.gray500.g, PDF_STYLES.colors.gray500.b);
  doc.text(`${label}:`, indent, yPos);
  
  // Valor
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  const valueText = value || '-';
  const labelWidth = doc.getTextWidth(`${label}:`);
  const maxWidth = 196 - indent - labelWidth - 4;
  const splitText = doc.splitTextToSize(valueText, maxWidth);
  
  if (splitText.length === 1) {
    doc.text(splitText[0], indent + labelWidth + 3, yPos);
    return yPos + 5.5;
  } else {
    doc.text(splitText, indent + 4, yPos + 3.5);
    return yPos + (splitText.length * 4) + 2;
  }
};

/**
 * Adiciona campo de textarea com estilo de card
 */
export const addTextareaField = (
  doc: jsPDF,
  label: string,
  value: string,
  yPos: number,
  indent: number = 16
): number => {
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(PDF_STYLES.colors.gray500.r, PDF_STYLES.colors.gray500.g, PDF_STYLES.colors.gray500.b);
  doc.text(`${label}:`, indent, yPos);
  yPos += 5;
  
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  const valueText = value || '-';
  const maxWidth = 196 - indent - 8;
  const splitText = doc.splitTextToSize(valueText, maxWidth);
  
  const boxHeight = (splitText.length * 4) + 6;
  const boxWidth = 186 - indent + 12;
  
  // Sombra do card (simulada com offset)
  doc.setFillColor(230, 230, 230);
  roundRect(doc, indent + 0.5, yPos - 1.5, boxWidth, boxHeight, 2, 'F');
  
  // Card principal
  doc.setFillColor(PDF_STYLES.colors.gray50.r, PDF_STYLES.colors.gray50.g, PDF_STYLES.colors.gray50.b);
  roundRect(doc, indent, yPos - 2, boxWidth, boxHeight, 2, 'F');
  
  // Borda sutil
  doc.setDrawColor(PDF_STYLES.colors.gray200.r, PDF_STYLES.colors.gray200.g, PDF_STYLES.colors.gray200.b);
  doc.setLineWidth(0.3);
  roundRect(doc, indent, yPos - 2, boxWidth, boxHeight, 2, 'S');
  
  // Texto
  doc.text(splitText, indent + 3, yPos + 1.5);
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
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(PDF_STYLES.colors.gray500.r, PDF_STYLES.colors.gray500.g, PDF_STYLES.colors.gray500.b);
  doc.text(`${label}:`, indent, yPos);
  yPos += 5;
  
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  
  if (!values || values.length === 0) {
    doc.text('-', indent + 3, yPos);
    return yPos + 5;
  }
  
  values.forEach(item => {
    // Bullet colorido
    doc.setFillColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
    doc.circle(indent + 4.5, yPos - 1, 0.8, 'F');
    doc.text(item, indent + 7, yPos);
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
  
  const boxHeight = 10 + (fieldsCount * 5) + 3;
  
  // Sombra do card (simulada com offset verde claro)
  doc.setFillColor(230, 247, 237);
  roundRect(doc, 13, yPos + 1, 186, boxHeight, 3, 'F');
  
  // Card principal
  doc.setFillColor(255, 255, 255);
  roundRect(doc, 12, yPos, 186, boxHeight, 3, 'F');
  
  // Borda verde
  doc.setDrawColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.setLineWidth(1);
  roundRect(doc, 12, yPos, 186, boxHeight, 3, 'S');
  
  // Header com fundo verde claro
  doc.setFillColor(PDF_STYLES.colors.primaryLight.r, PDF_STYLES.colors.primaryLight.g, PDF_STYLES.colors.primaryLight.b);
  roundRect(doc, 12, yPos, 186, 10, 3, 'F');
  
  // Ícone decorativo
  doc.setFillColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.circle(18, yPos + 5, 1.8, 'F');
  
  // Título do header
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(PDF_STYLES.colors.primaryDark.r, PDF_STYLES.colors.primaryDark.g, PDF_STYLES.colors.primaryDark.b);
  doc.text('📄 Informações do Documento', 23, yPos + 6.5);
  
  // Linha separadora sutil
  doc.setDrawColor(PDF_STYLES.colors.gray200.r, PDF_STYLES.colors.gray200.g, PDF_STYLES.colors.gray200.b);
  doc.setLineWidth(0.3);
  doc.line(16, yPos + 10, 194, yPos + 10);
  
  // Metadados
  let currentY = yPos + 15;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  
  if (metadata.createdBy) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(PDF_STYLES.colors.gray500.r, PDF_STYLES.colors.gray500.g, PDF_STYLES.colors.gray500.b);
    doc.text('Criado por:', 16, currentY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(metadata.createdBy, 40, currentY);
    currentY += 5;
  }
  
  if (metadata.createdAt) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(PDF_STYLES.colors.gray500.r, PDF_STYLES.colors.gray500.g, PDF_STYLES.colors.gray500.b);
    doc.text('Criado em:', 16, currentY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(new Date(metadata.createdAt).toLocaleDateString('pt-BR'), 40, currentY);
    currentY += 5;
  }
  
  if (metadata.status) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(PDF_STYLES.colors.gray500.r, PDF_STYLES.colors.gray500.g, PDF_STYLES.colors.gray500.b);
    doc.text('Status:', 16, currentY);
    
    // Badge de status com cor
    const statusColors: Record<string, { bg: { r: number; g: number; b: number }; text: { r: number; g: number; b: number } }> = {
      'Em andamento': { bg: { r: 254, g: 243, b: 199 }, text: { r: 146, g: 64, b: 14 } },
      'Concluído': { bg: { r: 220, g: 252, b: 231 }, text: { r: 22, g: 101, b: 52 } },
      'Pendente': { bg: { r: 254, g: 226, b: 226 }, text: { r: 153, g: 27, b: 27 } }
    };
    
    const statusColor = statusColors[metadata.status] || 
                       { bg: PDF_STYLES.colors.gray100, text: { r: 0, g: 0, b: 0 } };
    
    doc.setFillColor(statusColor.bg.r, statusColor.bg.g, statusColor.bg.b);
    roundRect(doc, 38, currentY - 3, 30, 5, 1.5, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(statusColor.text.r, statusColor.text.g, statusColor.text.b);
    doc.setFontSize(8);
    doc.text(metadata.status, 40, currentY);
    doc.setFontSize(8.5);
    doc.setTextColor(0, 0, 0);
    currentY += 5;
  }
  
  if (metadata.updatedAt) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(PDF_STYLES.colors.gray500.r, PDF_STYLES.colors.gray500.g, PDF_STYLES.colors.gray500.b);
    doc.text('Atualizado em:', 16, currentY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(new Date(metadata.updatedAt).toLocaleDateString('pt-BR'), 45, currentY);
    currentY += 5;
  }
  
  doc.setTextColor(0, 0, 0);
  return yPos + boxHeight + 6;
};

/**
 * Adiciona separador elegante
 */
export const addSeparator = (doc: jsPDF, yPos: number): number => {
  // Linha principal
  doc.setDrawColor(PDF_STYLES.colors.gray200.r, PDF_STYLES.colors.gray200.g, PDF_STYLES.colors.gray200.b);
  doc.setLineWidth(0.5);
  doc.line(16, yPos, 194, yPos);
  
  // Detalhe decorativo no centro
  doc.setFillColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.circle(105, yPos, 1, 'F');
  
  return yPos + 5;
};

/**
 * Adiciona rodapé moderno com número de página em círculo
 */
export const addFooter = (doc: jsPDF, pageNumber: number) => {
  // Linha decorativa superior
  doc.setDrawColor(PDF_STYLES.colors.gray200.r, PDF_STYLES.colors.gray200.g, PDF_STYLES.colors.gray200.b);
  doc.setLineWidth(0.3);
  doc.line(14, 283, 196, 283);
  
  // Número da página em círculo
  doc.setFillColor(PDF_STYLES.colors.primary.r, PDF_STYLES.colors.primary.g, PDF_STYLES.colors.primary.b);
  doc.circle(105, 287, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(String(pageNumber), 105, 288.5, { align: 'center' });
  
  // Nome do sistema
  doc.setTextColor(PDF_STYLES.colors.gray500.r, PDF_STYLES.colors.gray500.g, PDF_STYLES.colors.gray500.b);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Gerado pelo ${SYSTEM_NAME}`, 105, 293, { align: 'center' });
  
  doc.setTextColor(0, 0, 0);
};
