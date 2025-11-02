import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserBond } from '@/types/userBonds';
import { supabase } from '@/integrations/supabase/client';
import { Search } from 'lucide-react';

interface EditBondDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bond: UserBond | null;
  onSave: (bondId: string, type: string, identifier: string, courseId?: string, turno?: string) => Promise<boolean>;
  isSubmitting: boolean;
}

interface Course {
  id: string;
  name: string;
  turnos?: string[];
}

export const EditBondDialog: React.FC<EditBondDialogProps> = ({
  open,
  onOpenChange,
  bond,
  onSave,
  isSubmitting
}) => {
  const [type, setType] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [courseId, setCourseId] = useState('');
  const [turno, setTurno] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [availableTurnos, setAvailableTurnos] = useState<string[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [courseSearch, setCourseSearch] = useState('');
  
  // Verificar se pode editar curso (apenas se nunca foi usado no histórico)
  const canEditCourse = bond && !bond.used_in_history;
  
  // Filtrar cursos baseado na busca
  const filteredCourses = courses.filter(c => 
    c.name.toLowerCase().includes(courseSearch.toLowerCase())
  );

  useEffect(() => {
    if (bond) {
      setType(bond.type);
      setIdentifier(bond.identifier);
      setCourseId(bond.course_id || '');
      setTurno(bond.turno || '');
    }
  }, [bond]);

  useEffect(() => {
    if (type === 'Estudante') {
      fetchCourses();
    }
  }, [type]);

  useEffect(() => {
    if (courseId) {
      const selected = courses.find(c => c.id === courseId);
      setAvailableTurnos(selected?.turnos || []);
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
    if (!bond || !type || !identifier) return;
    
    if (type === 'Estudante' && (!courseId || !turno)) {
      return;
    }
    
    const success = await onSave(
      bond.id, 
      type, 
      identifier,
      type === 'Estudante' ? courseId : undefined,
      type === 'Estudante' ? turno : undefined
    );
    
    if (success) {
      onOpenChange(false);
    }
  };

  const getIdentifierLabel = () => {
    if (type === 'Estudante' || type === 'Docente' || type === 'Técnico Administrativo em Educação') {
      return 'Matrícula';
    }
    return 'CPF';
  };

  if (!bond) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Vínculo</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-bond-type">Tipo de Vínculo</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger id="edit-bond-type">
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
            <Label htmlFor="edit-bond-identifier">{getIdentifierLabel()}</Label>
            <Input
              id="edit-bond-identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={`Digite ${getIdentifierLabel().toLowerCase()}`}
            />
          </div>

          {type === 'Estudante' && (
            <>
              <div className="space-y-2">
                <Label>Curso</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar curso por nome..."
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    disabled={loadingCourses || !canEditCourse}
                    className="pl-9 mb-2"
                  />
                </div>
                <Select 
                  value={courseId} 
                  onValueChange={(value) => {
                    setCourseId(value);
                    setCourseSearch('');
                  }} 
                  disabled={loadingCourses || !canEditCourse}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={loadingCourses ? "Carregando..." : "Selecione o curso"} />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {filteredCourses.length === 0 ? (
                      <div className="py-6 text-center text-sm text-muted-foreground">
                        {courseSearch ? 'Nenhum curso encontrado.' : 'Nenhum curso disponível.'}
                      </div>
                    ) : (
                      filteredCourses.map((course) => (
                        <SelectItem key={course.id} value={course.id}>
                          {course.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {!canEditCourse && (
                  <p className="text-xs text-muted-foreground">
                    ⚠️ Curso não pode ser alterado pois este vínculo já foi usado em documentos.
                  </p>
                )}
              </div>

              {courseId && availableTurnos.length > 0 && (
                <div className="space-y-2">
                  <Label>Turno</Label>
                  <Select 
                    value={turno} 
                    onValueChange={setTurno}
                    disabled={!canEditCourse}
                  >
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
          >
            {isSubmitting ? 'Salvando...' : 'Salvar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
