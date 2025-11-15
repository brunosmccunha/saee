import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Trash2, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Course {
  id: string;
  name: string;
  nivel: string | null;
  formacao: string | null;
  group_id: string | null;
}

interface Period {
  id: string;
  period_number: number;
  period_type: 'year' | 'period';
}

interface DisciplineToAdd {
  id: string;
  name: string;
  description: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string | null;
  isGlobalAdmin: boolean;
  onSuccess?: () => void;
}

export const BulkAddDisciplinesToCourseDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  groupId,
  isGlobalAdmin,
  onSuccess
}) => {
  const { toast } = useToast();

  // Estado - Seleção de Contexto
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [periods, setPeriods] = useState<Period[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('');

  // Estado - Formulário de Disciplina
  const [disciplineName, setDisciplineName] = useState('');
  const [disciplineDescription, setDisciplineDescription] = useState('');

  // Estado - Lista de Disciplinas a Adicionar
  const [disciplines, setDisciplines] = useState<DisciplineToAdd[]>([]);

  // Estado - Busca de disciplinas
  const [searchDiscipline, setSearchDiscipline] = useState('');

  // Estado - Salvamento
  const [saving, setSaving] = useState(false);

  // Buscar cursos ao abrir
  useEffect(() => {
    if (open) {
      fetchCourses();
    } else {
      resetForm();
    }
  }, [open]);

  const fetchCourses = async () => {
    const { data: allCourses, error } = await supabase
      .from('courses')
      .select('id, name, nivel, formacao, group_id')
      .eq('active', true)
      .order('name');
    
    if (error) {
      console.error('Erro ao buscar cursos:', error);
      return;
    }

    // LÓGICA OPÇÃO 3:
    // - Admin Global → TODOS os cursos
    // - Admin de Campus → cursos do campus + sem grupo
    const filteredCourses = isGlobalAdmin
      ? (allCourses || [])
      : (allCourses || []).filter(c => 
          c.group_id === groupId || c.group_id === null
        );
    
    setCourses(filteredCourses);
  };

  // Buscar períodos quando curso é selecionado
  useEffect(() => {
    if (selectedCourse) {
      fetchPeriods();
    } else {
      setPeriods([]);
      setSelectedPeriod('');
    }
  }, [selectedCourse]);

  const fetchPeriods = async () => {
    const { data, error } = await supabase
      .from('course_periods')
      .select('id, period_number, period_type')
      .eq('course_id', selectedCourse)
      .eq('active', true)
      .order('period_number');
    
    if (!error && data) {
      setPeriods(data as Period[]);
    }
  };

  // Adicionar disciplina à lista
  const handleAddToList = () => {
    if (!disciplineName.trim()) {
      toast({
        variant: "destructive",
        title: "Nome obrigatório",
        description: "Por favor, informe o nome da disciplina."
      });
      return;
    }

    // Validar duplicata na lista local
    if (disciplines.some(d => d.name.toLowerCase() === disciplineName.trim().toLowerCase())) {
      toast({
        variant: "destructive",
        title: "Disciplina duplicada",
        description: "Esta disciplina já está na lista de adição."
      });
      return;
    }

    const newDiscipline: DisciplineToAdd = {
      id: `temp-${Date.now()}-${Math.random()}`,
      name: disciplineName.trim(),
      description: disciplineDescription.trim()
    };

    setDisciplines([...disciplines, newDiscipline]);
    
    // Limpar formulário
    setDisciplineName('');
    setDisciplineDescription('');
    
    toast({
      title: "Disciplina adicionada à lista",
      description: `${newDiscipline.name} será criada ao salvar.`
    });
  };

  // Remover disciplina da lista
  const handleRemoveFromList = (id: string) => {
    setDisciplines(disciplines.filter(d => d.id !== id));
  };

  // Salvar todas as disciplinas
  const handleSave = async () => {
    if (!selectedCourse || !selectedPeriod || disciplines.length === 0) {
      toast({
        variant: "destructive",
        title: "Dados incompletos",
        description: "Selecione curso, período e adicione pelo menos uma disciplina."
      });
      return;
    }

    setSaving(true);
    try {
      // Buscar disciplinas que já existem no curso (em qualquer período)
      const { data: existingInCourse } = await supabase
        .from('course_disciplines')
        .select(`
          disciplines!inner(id, name),
          course_periods!inner(course_id)
        `)
        .eq('course_periods.course_id', selectedCourse);

      const existingNamesInCourse = new Set(
        (existingInCourse || []).map(item => 
          item.disciplines.name.toLowerCase()
        )
      );

      const created = [];
      const skipped = [];
      const errors = [];

      for (const disc of disciplines) {
        const nameLower = disc.name.toLowerCase();

        // Validação: disciplina já existe no curso?
        if (existingNamesInCourse.has(nameLower)) {
          skipped.push({
            name: disc.name,
            reason: 'já existe no curso'
          });
          continue;
        }

        // 1. Criar disciplina (SEMPRE usar o group_id do curso, não do usuário)
        const { data: newDiscipline, error: createError } = await supabase
          .from('disciplines')
          .insert({
            name: disc.name,
            description: disc.description || null,
            group_id: courses.find(c => c.id === selectedCourse)?.group_id || null,
            active: true
          })
          .select()
          .single();

        if (createError) {
          console.error('Erro ao criar disciplina:', createError);
          errors.push(disc.name);
          continue;
        }

        // 2. Vincular ao período
        const { error: linkError } = await supabase
          .from('course_disciplines')
          .insert({
            discipline_id: newDiscipline.id,
            course_period_id: selectedPeriod
          });

        if (linkError) {
          console.error('Erro ao vincular disciplina:', linkError);
          errors.push(disc.name);
        } else {
          created.push(disc.name);
          existingNamesInCourse.add(nameLower); // Adicionar ao set para evitar duplicatas no loop
        }
      }

      // Mensagem de resultado
      const messages = [];
      if (created.length > 0) {
        messages.push(`✅ ${created.length} disciplina(s) criada(s) com sucesso`);
      }
      if (skipped.length > 0) {
        messages.push(`⚠️ ${skipped.length} já existia(m) no curso: ${skipped.map(s => s.name).join(', ')}`);
      }
      if (errors.length > 0) {
        messages.push(`❌ ${errors.length} falhou(aram): ${errors.join(', ')}`);
      }

      toast({
        title: created.length > 0 ? "Disciplinas adicionadas!" : "Nenhuma disciplina adicionada",
        description: messages.join('\n'),
        variant: created.length > 0 ? "default" : "destructive"
      });

      if (created.length > 0) {
        onSuccess?.();
        onOpenChange(false);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar disciplinas",
        description: error.message
      });
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setSelectedCourse('');
    setSelectedPeriod('');
    setDisciplineName('');
    setDisciplineDescription('');
    setDisciplines([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adicionar Disciplinas em Curso</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* ETAPA 1: Seleção de Contexto */}
          <div className="space-y-4">
            <h3 className="font-semibold">1. Selecionar Contexto</h3>
            
            <div>
              <Label>Curso *</Label>
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o curso" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map(course => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name}
                      {course.nivel && ` - ${course.nivel}`}
                      {course.formacao && ` - ${course.formacao}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedCourse && (
              <div>
                <Label>Período/Ano *</Label>
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o período/ano" />
                  </SelectTrigger>
                  <SelectContent>
                    {periods.map(period => (
                      <SelectItem key={period.id} value={period.id}>
                        {period.period_number}º {period.period_type === 'year' ? 'Ano' : 'Período'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {selectedPeriod && (
            <>
              <Separator />

              {/* ETAPA 2: Formulário Inline de Disciplina */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">2. Adicionar Disciplinas</h3>
                  <Input
                    placeholder="Buscar disciplinas..."
                    className="max-w-xs"
                    value={searchDiscipline}
                    onChange={(e) => setSearchDiscipline(e.target.value)}
                  />
                </div>
                
                <div className="border rounded-lg p-4 space-y-3 bg-muted/50">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="disc-name">Nome da Disciplina *</Label>
                      <Input
                        id="disc-name"
                        value={disciplineName}
                        onChange={(e) => setDisciplineName(e.target.value)}
                        placeholder="Ex: Matemática Financeira"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddToList();
                          }
                        }}
                      />
                    </div>
                    <div>
                      <Label htmlFor="disc-desc">Descrição (opcional)</Label>
                      <Input
                        id="disc-desc"
                        value={disciplineDescription}
                        onChange={(e) => setDisciplineDescription(e.target.value)}
                        placeholder="Ex: Cálculos financeiros básicos"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddToList();
                          }
                        }}
                      />
                    </div>
                  </div>
                  <Button 
                    onClick={handleAddToList}
                    variant="secondary"
                    size="sm"
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar à Lista
                  </Button>
                </div>
              </div>

              {/* ETAPA 3: Lista de Disciplinas Adicionadas */}
              {disciplines.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="font-semibold">
                      3. Disciplinas Adicionadas ({disciplines.length})
                    </h3>

                    <ScrollArea className="h-64 border rounded-md p-3">
                      <div className="space-y-2">
                        {disciplines
                          .filter(d => 
                            searchDiscipline.trim() === '' || 
                            d.name.toLowerCase().includes(searchDiscipline.toLowerCase())
                          )
                          .map((disc, index) => (
                          <div 
                            key={disc.id} 
                            className="flex items-start gap-3 p-3 bg-muted rounded-lg"
                          >
                            <div className="flex-1">
                              <p className="font-medium">
                                {index + 1}. {disc.name}
                              </p>
                              {disc.description && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  {disc.description}
                                </p>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveFromList(disc.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!selectedCourse || !selectedPeriod || disciplines.length === 0 || saving}
          >
            {saving ? 'Salvando...' : `Salvar Todas (${disciplines.length} disciplinas)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
