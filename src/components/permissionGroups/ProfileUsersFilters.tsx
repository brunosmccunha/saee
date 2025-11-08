import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Search, ArrowUpDown } from 'lucide-react';
import { 
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';

export const userTypeOptions = [
  { value: 'all', label: 'Todos' },
  { value: 'Docente', label: 'Docente' },
  { value: 'Técnico Administrativo em Educação', label: 'Técnico Administrativo em Educação' },
  { value: 'Estudante', label: 'Estudante' },
  { value: 'Responsável', label: 'Responsável' },
  { value: 'Colaborador externo', label: 'Colaborador externo' },
];

export const sortOptions = [
  { value: 'name', label: 'Nome' },
  { value: 'email', label: 'E-mail' },
  { value: 'type', label: 'Tipo' },
  { value: 'created_at', label: 'Data de criação' },
  { value: 'identifier', label: 'Matrícula/CPF' },
];

interface ProfileUsersFiltersProps {
  filters: {
    search: string;
    type: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  };
  onFiltersChange: (filters: { search: string; type: string; sortBy: string; sortOrder: 'asc' | 'desc' }) => void;
}

export const ProfileUsersFilters: React.FC<ProfileUsersFiltersProps> = ({
  filters,
  onFiltersChange
}) => {
  const [localSearch, setLocalSearch] = useState(filters.search);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== filters.search) {
        onFiltersChange({
          ...filters,
          search: localSearch
        });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [localSearch]);

  // Sync with external changes
  useEffect(() => {
    setLocalSearch(filters.search);
  }, [filters.search]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearch(e.target.value);
  };

  const handleTypeChange = (value: string) => {
    onFiltersChange({
      ...filters,
      type: value === 'all' ? '' : value
    });
  };

  const handleSortChange = (value: string) => {
    onFiltersChange({
      ...filters,
      sortBy: value
    });
  };

  const toggleSortOrder = () => {
    onFiltersChange({
      ...filters,
      sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc'
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar por nome, e-mail ou matrícula"
            value={localSearch}
            onChange={handleSearchChange}
            className="pl-8"
          />
        </div>
        
        <Select value={filters.type || 'all'} onValueChange={handleTypeChange}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder="Filtrar por tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {userTypeOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground whitespace-nowrap">Ordenar por:</span>
        <Select value={filters.sortBy} onValueChange={handleSortChange}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {sortOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon"
          onClick={toggleSortOrder}
          title={filters.sortOrder === 'asc' ? 'Crescente' : 'Decrescente'}
        >
          <ArrowUpDown className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
