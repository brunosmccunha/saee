
import React from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { 
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const userTypeOptions = [
  { value: 'all', label: 'Todos' },
  { value: 'Docente', label: 'Docente' },
  { value: 'Técnico Administrativo em Educação', label: 'Técnico Administrativo em Educação' },
  { value: 'Estudante', label: 'Estudante' },
  { value: 'Responsável', label: 'Responsável' },
  { value: 'Colaborador externo', label: 'Colaborador externo' },
];

interface UsersFiltersProps {
  filters: {
    search: string;
    type: string;
  };
  onFiltersChange: (filters: { search: string; type: string }) => void;
}

export const UsersFilters: React.FC<UsersFiltersProps> = ({
  filters,
  onFiltersChange
}) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({
      ...filters,
      search: e.target.value
    });
  };

  const handleTypeChange = (value: string) => {
    onFiltersChange({
      ...filters,
      type: value === 'all' ? '' : value
    });
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative flex-1 sm:max-w-md">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
        <Input
          placeholder="Buscar por nome, matrícula ou CPF"
          value={filters.search}
          onChange={handleSearchChange}
          className="pl-8"
        />
      </div>
      
      <Select value={filters.type || 'all'} onValueChange={handleTypeChange}>
        <SelectTrigger className="w-full sm:w-48">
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
  );
};
