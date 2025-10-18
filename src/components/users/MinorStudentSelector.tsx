import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';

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
            const birth = new Date(student.birth_date);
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

  return (
    <div className="space-y-2">
      <Label className={className}>Estudantes Supervisionados (opcional)</Label>
      <ScrollArea className="h-[200px] w-full rounded-md border p-4">
        <div className="space-y-3">
          {minorStudents.map((student) => (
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
