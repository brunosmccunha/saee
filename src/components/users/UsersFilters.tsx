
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
  { value: 'Servidor', label: 'Servidor' },
  { value: 'Estudante', label: 'Estudante' },
  { value: 'Responsável', label: 'Responsável' },
  { value: 'Colaborador externo', label: 'Colaborador externo' },
];

interface UsersFiltersProps {
  searchTerm: string;
  selectedType: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onTypeChange: (value: string) => void;
}

export const UsersFilters: React.FC<UsersFiltersProps> = ({
  searchTerm,
  selectedType,
  onSearchChange,
  onTypeChange
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative flex-1 sm:max-w-md">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
        <Input
          placeholder="Buscar por nome, matrícula ou CPF"
          value={searchTerm}
          onChange={onSearchChange}
          className="pl-8"
        />
      </div>
      
      <Select value={selectedType} onValueChange={onTypeChange}>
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
