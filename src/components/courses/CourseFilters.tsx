
import React from 'react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface CourseFiltersProps {
  selectedYear: number | null;
  selectedSemester: number | null;
  handleYearFilter: (value: string) => void;
  handleSemesterFilter: (value: string) => void;
  availableYears: number[];
}

const CourseFilters: React.FC<CourseFiltersProps> = ({
  selectedYear,
  selectedSemester,
  handleYearFilter,
  handleSemesterFilter,
  availableYears,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Filtrar Cursos</CardTitle>
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>
  );
};

export default CourseFilters;
