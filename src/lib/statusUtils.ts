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

export const getStatusColor = (status: string): string => {
  const normalized = status.toLowerCase();
  
  if (normalized === 'concluído' || normalized === 'finalizado' || normalized === 'ativo') {
    return "bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700";
  }
  
  if (normalized === 'em elaboração' || normalized === 'active') {
    return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
  }
  
  if (normalized === 'em revisão') {
    return "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 hover:text-blue-700";
  }
  
  return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
};
