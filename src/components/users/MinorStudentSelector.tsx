import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { parseISO } from 'date-fns';

interface MinorStudentSelectorProps {
  value: string[];
  onChange: (value: string[]) => void;
  className?: string;
}

export const MinorStudentSelector: React.FC<MinorStudentSelectorProps> = ({
  value,
  onChange,
  className
}) => {
  const [minorStudents, setMinorStudents] = useState<Array<{ id: string; name: string; identifier: string; age: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [studentSearch, setStudentSearch] = useState('');

  useEffect(() => {
    fetchMinorStudents();
  }, []);

  const fetchMinorStudents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, identifier, birth_date')
        .eq('type', 'Estudante')
        .not('birth_date', 'is', null);

      if (error) throw error;

      if (data) {
        const today = new Date();
        const minors = data
          .map(student => {
            if (!student.birth_date) return null;
            const birth = parseISO(student.birth_date);
            let age = today.getFullYear() - birth.getFullYear();
            const monthDiff = today.getMonth() - birth.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
              age--;
            }
            return age < 18 ? { ...student, age } : null;
          })
          .filter((s): s is NonNullable<typeof s> => s !== null);

        setMinorStudents(minors);
      }
    } catch (error) {
      console.error('Erro ao carregar estudantes menores:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (studentId: string) => {
    const newValue = value.includes(studentId)
      ? value.filter(id => id !== studentId)
      : [...value, studentId];
    onChange(newValue);
  };

  if (loading) {
    return <p className="text-sm text-muted-foreground">Carregando estudantes...</p>;
  }

  if (minorStudents.length === 0) {
    return <p className="text-sm text-muted-foreground">Nenhum estudante menor de 18 anos cadastrado.</p>;
  }

  const filteredStudents = minorStudents.filter(student =>
    student.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    student.identifier.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <div className="space-y-2">
      <Label className={className}>Estudantes Supervisionados (opcional)</Label>
      <div className="space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou matrícula..."
            value={studentSearch}
            onChange={(e) => setStudentSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {filteredStudents.length} de {minorStudents.length} estudante(s)
        </p>
      </div>
      <ScrollArea className="h-[200px] w-full rounded-md border p-4">
        <div className="space-y-3">
          {filteredStudents.map((student) => (
            <div key={student.id} className="flex items-center space-x-2">
              <Checkbox
                id={student.id}
                checked={value.includes(student.id)}
                onCheckedChange={() => handleToggle(student.id)}
              />
              <label
                htmlFor={student.id}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                {student.name} ({student.identifier}) - {student.age} anos
              </label>
            </div>
          ))}
        </div>
      </ScrollArea>
      {value.length > 0 && (
        <p className="text-sm text-muted-foreground">
          {value.length} estudante{value.length > 1 ? 's' : ''} selecionado{value.length > 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
};
