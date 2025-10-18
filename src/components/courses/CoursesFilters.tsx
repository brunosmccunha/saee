import React from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';

interface CoursesFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  nivelFilter: string;
  onNivelFilterChange: (value: string) => void;
  formacaoFilter: string;
  onFormacaoFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
}

const CoursesFilters: React.FC<CoursesFiltersProps> = ({
  searchTerm,
  onSearchChange,
  nivelFilter,
  onNivelFilterChange,
  formacaoFilter,
  onFormacaoFilterChange,
  statusFilter,
  onStatusFilterChange,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>

      <Select value={nivelFilter} onValueChange={onNivelFilterChange}>
        <SelectTrigger>
          <SelectValue placeholder="Filtrar por nível" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os níveis</SelectItem>
          <SelectItem value="Técnico">Técnico</SelectItem>
          <SelectItem value="Especialização Técnica">Especialização Técnica</SelectItem>
          <SelectItem value="Graduação">Graduação</SelectItem>
          <SelectItem value="Pós-Graduação">Pós-Graduação</SelectItem>
        </SelectContent>
      </Select>

      <Select value={formacaoFilter} onValueChange={onFormacaoFilterChange}>
        <SelectTrigger>
          <SelectValue placeholder="Filtrar por formação" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as formações</SelectItem>
          <SelectItem value="Técnico Integrado">Técnico Integrado</SelectItem>
          <SelectItem value="Técnico Subsequente">Técnico Subsequente</SelectItem>
          <SelectItem value="Especialização Técnica">Especialização Técnica</SelectItem>
          <SelectItem value="Tecnológico">Tecnológico</SelectItem>
          <SelectItem value="Bacharelado">Bacharelado</SelectItem>
          <SelectItem value="Licenciatura">Licenciatura</SelectItem>
          <SelectItem value="Especialização">Especialização</SelectItem>
          <SelectItem value="Mestrado">Mestrado</SelectItem>
          <SelectItem value="Doutorado">Doutorado</SelectItem>
        </SelectContent>
      </Select>

      <Select value={statusFilter} onValueChange={onStatusFilterChange}>
        <SelectTrigger>
          <SelectValue placeholder="Filtrar por status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          <SelectItem value="active">Ativos</SelectItem>
          <SelectItem value="inactive">Inativos</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default CoursesFilters;
