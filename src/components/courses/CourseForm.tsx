import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Group } from '@/types/permissionGroups';
import { Course } from '@/types/courseTypes';
import { Plus, X } from 'lucide-react';
import { useUserGroup } from '@/context/UserGroupContext';
import CoordinatorSelector from './CoordinatorSelector';
import { useIsMobile } from '@/hooks/use-mobile';

interface CourseFormProps {
  open: boolean;
  onClose: () => void;
  onSave: (name: string, groupId: string | null, nivel: string | null, formacao: string | null, coordenadorId: string | null, turnos: string[] | null) => Promise<void>;
  course?: Course | null;
  groups: Group[];
}

const defaultNiveis = ['Técnico', 'Especialização Técnica', 'Graduação', 'Pós-Graduação'];
const formacoesPorNivel: Record<string, string[]> = {
  'Técnico': ['Técnico Integrado', 'Técnico Subsequente'],
  'Especialização Técnica': ['Especialização Técnica'],
  'Graduação': ['Tecnológico', 'Bacharelado', 'Licenciatura'],
  'Pós-Graduação': ['Especialização', 'Mestrado', 'Doutorado'],
};

const CourseForm: React.FC<CourseFormProps> = ({ 
  open, 
  onClose, 
  onSave, 
  course = null,
  groups
}) => {
  const { userGroupId, isGlobalAdmin } = useUserGroup();
  const isMobile = useIsMobile();
  const [name, setName] = useState('');
  const [groupId, setGroupId] = useState<string>('none');
  const [nivel, setNivel] = useState<string>('');
  const [formacao, setFormacao] = useState<string>('');
  const [coordenadorId, setCoordenadorId] = useState<string | null>(null);
  const [turnos, setTurnos] = useState<string[]>([]);
  const [active, setActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customNiveis, setCustomNiveis] = useState<string[]>([]);
  const [customFormacoes, setCustomFormacoes] = useState<string[]>([]);
  const [newNivel, setNewNivel] = useState('');
  const [newFormacao, setNewFormacao] = useState('');
  const [showNivelInput, setShowNivelInput] = useState(false);
  const [showFormacaoInput, setShowFormacaoInput] = useState(false);

  useEffect(() => {
    if (course) {
      setName(course.name);
      setGroupId(course.group_id || 'none');
      setNivel(course.nivel || '');
      setFormacao(course.formacao || '');
      setCoordenadorId(course.coordenador_id || null);
      setTurnos(course.turnos || []);
      setActive(course.active ?? true);
    } else {
      setName('');
      setGroupId(userGroupId || 'none');
      setNivel('');
      setFormacao('');
      setCoordenadorId(null);
      setTurnos([]);
      setActive(true);
      setCustomNiveis([]);
      setCustomFormacoes([]);
    }
  }, [course, open, userGroupId]);

  const toggleTurno = (turno: string) => {
    setTurnos(prev => 
      prev.includes(turno) 
        ? prev.filter(t => t !== turno)
        : [...prev, turno]
    );
  };

  const handleSubmit = async () => {
    if (!name.trim()) return;
    
    setIsSubmitting(true);
    try {
      await onSave(
        name, 
        groupId === 'none' ? null : groupId,
        nivel || null,
        formacao || null,
        coordenadorId,
        turnos.length > 0 ? turnos : null
      );
      onClose();
    } catch (error) {
      console.error('Error saving course:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddNivel = () => {
    if (newNivel.trim() && !allNiveis.includes(newNivel.trim())) {
      setCustomNiveis([...customNiveis, newNivel.trim()]);
      setNivel(newNivel.trim());
      setNewNivel('');
      setShowNivelInput(false);
    }
  };

  const handleAddFormacao = () => {
    if (newFormacao.trim() && !allFormacoes.includes(newFormacao.trim())) {
      setCustomFormacoes([...customFormacoes, newFormacao.trim()]);
      setFormacao(newFormacao.trim());
      setNewFormacao('');
      setShowFormacaoInput(false);
    }
  };

  const allNiveis = [...defaultNiveis, ...customNiveis];
  const allFormacoes = nivel && formacoesPorNivel[nivel] 
    ? [...formacoesPorNivel[nivel], ...customFormacoes]
    : customFormacoes;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md md:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className={isMobile ? 'text-base' : 'text-lg'}>
            {course ? 'Editar Curso' : 'Adicionar Curso'}
          </DialogTitle>
          <DialogDescription className="text-sm">
            {course ? 'Modifique os dados do curso.' : 'Preencha os dados para adicionar um novo curso.'}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="name" className={isMobile ? 'text-sm' : ''}>Nome do Curso *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Digite o nome do curso"
              className={isMobile ? 'text-sm' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nivel">Nível</Label>
            <Select value={nivel} onValueChange={setNivel}>
              <SelectTrigger id="nivel">
                <SelectValue placeholder="Selecione o nível" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {allNiveis.map((n) => (
                    <SelectItem key={n} value={n}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {!showNivelInput ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowNivelInput(true)}
                className="mt-2 w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Novo Nível
              </Button>
            ) : (
              <div className="flex gap-2 mt-2">
                <Input
                  value={newNivel}
                  onChange={(e) => setNewNivel(e.target.value)}
                  placeholder="Nome do novo nível"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddNivel()}
                />
                <Button type="button" size="sm" onClick={handleAddNivel}>
                  <Plus className="h-4 w-4" />
                </Button>
                <Button 
                  type="button" 
                  size="sm" 
                  variant="outline"
                  onClick={() => {
                    setShowNivelInput(false);
                    setNewNivel('');
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          {nivel && (
            <div className="space-y-2">
              <Label htmlFor="formacao">Formação</Label>
              <Select value={formacao} onValueChange={setFormacao}>
                <SelectTrigger id="formacao">
                  <SelectValue placeholder="Selecione a formação" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {allFormacoes.map((f) => (
                      <SelectItem key={f} value={f}>
                        {f}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {!showFormacaoInput ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFormacaoInput(true)}
                  className="mt-2 w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Nova Formação
                </Button>
              ) : (
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newFormacao}
                    onChange={(e) => setNewFormacao(e.target.value)}
                    placeholder="Nome da nova formação"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddFormacao()}
                  />
                  <Button type="button" size="sm" onClick={handleAddFormacao}>
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button 
                    type="button" 
                    size="sm" 
                    variant="outline"
                    onClick={() => {
                      setShowFormacaoInput(false);
                      setNewFormacao('');
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="group">Grupo de Permissão</Label>
            <Select 
              value={groupId} 
              onValueChange={setGroupId}
              disabled={!isGlobalAdmin && !!userGroupId}
            >
              <SelectTrigger id="group">
                <SelectValue placeholder="Selecione o grupo (opcional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {isGlobalAdmin && <SelectItem value="none">Nenhum</SelectItem>}
                  {groups
                    .filter(group => isGlobalAdmin || group.id === userGroupId)
                    .map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name}
                      </SelectItem>
                    ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <CoordinatorSelector
            groupId={groupId === 'none' ? null : groupId}
            value={coordenadorId}
            onChange={setCoordenadorId}
          />

          <div className="space-y-2">
            <Label className={isMobile ? 'text-sm' : ''}>Turnos Oferecidos</Label>
            <div className="grid grid-cols-2 gap-3 mt-2">
              {['Matutino', 'Vespertino', 'Noturno', 'Integral'].map((turno) => (
                <div key={turno} className="flex items-center space-x-2">
                  <Checkbox 
                    id={`turno-${turno}`}
                    checked={turnos.includes(turno)}
                    onCheckedChange={() => toggleTurno(turno)}
                  />
                  <Label 
                    htmlFor={`turno-${turno}`}
                    className={`font-normal cursor-pointer ${isMobile ? 'text-sm' : ''}`}
                  >
                    {turno}
                  </Label>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="active"
              checked={active}
              onCheckedChange={(checked) => setActive(checked as boolean)}
            />
            <Label htmlFor="active" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Curso Ativo
            </Label>
          </div>
        </div>
      
        <DialogFooter className={isMobile ? 'flex-col gap-2' : ''}>
          <Button 
            variant="outline" 
            onClick={onClose} 
            disabled={isSubmitting}
            className={isMobile ? 'w-full' : ''}
          >
            Cancelar
          </Button>
          <Button 
            className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full' : ''}`}
            onClick={handleSubmit}
            disabled={isSubmitting || !name.trim()}
          >
            {isSubmitting ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CourseForm;
