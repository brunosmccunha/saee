import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

interface AddBondDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (type: string, identifier: string, courseId?: string, turno?: string) => Promise<boolean>;
  isSubmitting: boolean;
}

interface Course {
  id: string;
  name: string;
  turnos?: string[];
}

export const AddBondDialog: React.FC<AddBondDialogProps> = ({
  open,
  onOpenChange,
  onAdd,
  isSubmitting
}) => {
  const [type, setType] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [courseId, setCourseId] = useState('');
  const [turno, setTurno] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [availableTurnos, setAvailableTurnos] = useState<string[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [courseOpen, setCourseOpen] = useState(false);

  useEffect(() => {
    if (type === 'Estudante') {
      fetchCourses();
    }
  }, [type]);

  useEffect(() => {
    if (courseId) {
      const selected = courses.find(c => c.id === courseId);
      setAvailableTurnos(selected?.turnos || []);
      setTurno('');
    }
  }, [courseId, courses]);

  const fetchCourses = async () => {
    setLoadingCourses(true);
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('id, name, turnos')
        .eq('active', true)
        .order('name');

      if (error) throw error;
      setCourses(data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoadingCourses(false);
    }
  };

  const handleSubmit = async () => {
    if (!type || !identifier) return;
    
    if (type === 'Estudante' && (!courseId || !turno)) {
      return;
    }
    
    const success = await onAdd(
      type, 
      identifier, 
      type === 'Estudante' ? courseId : undefined,
      type === 'Estudante' ? turno : undefined
    );
    
    if (success) {
      setType('');
      setIdentifier('');
      setCourseId('');
      setTurno('');
      onOpenChange(false);
    }
  };

  const getIdentifierLabel = () => {
    if (type === 'Estudante' || type === 'Docente' || type === 'Técnico Administrativo em Educação') {
      return 'Matrícula';
    }
    return 'CPF';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Vínculo</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="type">Tipo de Vínculo</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Docente">Docente</SelectItem>
                <SelectItem value="Técnico Administrativo em Educação">Técnico Administrativo em Educação</SelectItem>
                <SelectItem value="Estudante">Estudante</SelectItem>
                <SelectItem value="Responsável">Responsável</SelectItem>
                <SelectItem value="Colaborador externo">Colaborador externo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="identifier">{getIdentifierLabel()}</Label>
            <Input
              id="identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={`Digite ${getIdentifierLabel().toLowerCase()}`}
            />
          </div>

          {type === 'Estudante' && (
            <>
              <div className="space-y-2">
                <Label>Curso</Label>
                <Popover open={courseOpen} onOpenChange={setCourseOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={courseOpen}
                      className="w-full justify-between"
                      disabled={loadingCourses}
                    >
                      {loadingCourses
                        ? "Carregando..."
                        : courseId
                          ? courses.find((c) => c.id === courseId)?.name
                          : "Selecione o curso..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Buscar curso por nome..." />
                      <CommandList>
                        <CommandEmpty>Nenhum curso encontrado.</CommandEmpty>
                        <CommandGroup>
                          {courses.map((course) => (
                            <CommandItem
                              key={course.id}
                              value={course.name}
                              onSelect={() => {
                                setCourseId(course.id);
                                setCourseOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  courseId === course.id ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {course.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {courseId && availableTurnos.length > 0 && (
                <div className="space-y-2">
                  <Label>Turno</Label>
                  <Select value={turno} onValueChange={setTurno}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o turno" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTurnos.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting || !type || !identifier || (type === 'Estudante' && (!courseId || !turno))}
            className="bg-brasil-green hover:bg-brasil-green/90"
          >
            {isSubmitting ? "Adicionando..." : "Adicionar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};