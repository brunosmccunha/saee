import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, ArrowUpDown } from 'lucide-react';

interface PAEEFiltersProps {
  filters: {
    search: string;
    status: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  };
  onFiltersChange: (filters: PAEEFiltersProps['filters']) => void;
}

export const PAEEFilters: React.FC<PAEEFiltersProps> = ({ filters, onFiltersChange }) => {
  const [localSearch, setLocalSearch] = useState(filters.search);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      onFiltersChange({ ...filters, search: localSearch });
    }, 300);

    return () => clearTimeout(timer);
  }, [localSearch]);

  const handleStatusChange = (value: string) => {
    onFiltersChange({ ...filters, status: value });
  };

  const handleSortByChange = (value: string) => {
    onFiltersChange({ ...filters, sortBy: value });
  };

  const toggleSortOrder = () => {
    onFiltersChange({ 
      ...filters, 
      sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' 
    });
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative w-full sm:w-64">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Buscar por nome ou matrícula"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="pl-8"
        />
      </div>
      
      <Select value={filters.status} onValueChange={handleStatusChange}>
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="Filtrar por status" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="Em elaboração">Em elaboração</SelectItem>
            <SelectItem value="Ativo">Ativo</SelectItem>
            <SelectItem value="Em revisão">Em revisão</SelectItem>
            <SelectItem value="Não autorizado">Não autorizado</SelectItem>
            <SelectItem value="Inativo">Inativo</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>

      <Select value={filters.sortBy} onValueChange={handleSortByChange}>
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="Ordenar por" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="student_name">Nome do Estudante</SelectItem>
            <SelectItem value="student_identifier">Matrícula</SelectItem>
            <SelectItem value="status">Status</SelectItem>
            <SelectItem value="updated_at">Data de Atualização</SelectItem>
            <SelectItem value="created_at">Data de Criação</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>

      <Button
        variant="outline"
        size="icon"
        onClick={toggleSortOrder}
        title={filters.sortOrder === 'asc' ? 'Ordem crescente' : 'Ordem decrescente'}
      >
        <ArrowUpDown className="h-4 w-4" />
      </Button>
    </div>
  );
};
