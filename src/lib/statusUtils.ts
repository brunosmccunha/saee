/**
 * FASE 3: Tradução de status para exibição na UI
 */

export const getStatusLabel = (status: string): string => {
  const statusMap: Record<string, string> = {
    'active': 'Em elaboração',
    'concluido': 'Concluído',
    'em_elaboracao': 'Em elaboração',
    'pendente': 'Pendente',
    'aprovado': 'Aprovado',
    'rejeitado': 'Rejeitado'
  };
  
  return statusMap[status.toLowerCase()] || status;
};

export const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const normalized = status.toLowerCase();
  
  if (normalized === 'concluido' || normalized === 'aprovado') {
    return 'default';
  }
  
  if (normalized === 'active' || normalized === 'em_elaboracao' || normalized === 'pendente') {
    return 'secondary';
  }
  
  if (normalized === 'rejeitado') {
    return 'destructive';
  }
  
  return 'outline';
};
