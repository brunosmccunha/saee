
import React from 'react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CourseFiltersProps {
  selectedYear: number | null;
  selectedSemester: number | null;
  availableYears: number[];
  onFilterChange: (year: number | null, semester: number | null) => void;
}

const CourseFilters: React.FC<CourseFiltersProps> = ({
  selectedYear,
  selectedSemester,
  availableYears,
  onFilterChange,
}) => {
  const handleYearFilter = (value: string) => {
    const year = value === 'all' ? null : parseInt(value, 10);
    onFilterChange(year, selectedSemester);
  };

  const handleSemesterFilter = (value: string) => {
    const semester = value === 'all' ? null : parseInt(value, 10);
    onFilterChange(selectedYear, semester);
  };

  return (
    <div>
      <h3 className="text-lg font-medium mb-4">Filtrar Cursos</h3>
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="w-full sm:w-1/2">
          <Select
            value={selectedYear ? selectedYear.toString() : 'all'}
            onValueChange={handleYearFilter}
          >
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por ano" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">Todos os anos</SelectItem>
                {availableYears.map(year => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-1/2">
          <Select
            value={selectedSemester ? selectedSemester.toString() : 'all'}
            onValueChange={handleSemesterFilter}
          >
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por semestre" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">Todos os semestres</SelectItem>
                <SelectItem value="1">1º Semestre</SelectItem>
                <SelectItem value="2">2º Semestre</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default CourseFilters;
