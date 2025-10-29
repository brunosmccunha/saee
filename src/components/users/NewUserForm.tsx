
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
import { useIsMobile } from '@/hooks/use-mobile';
import { ResponsibleSelector } from './ResponsibleSelector';
import { MinorStudentSelector } from './MinorStudentSelector';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { parseISO } from 'date-fns';

interface NewUserFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (userData: {
    name: string;
    type: string;
    identifier: string;
    email: string;
    password: string;
    birth_date?: string;
    responsible_id?: string;
    supervised_students?: string[];
    default_role?: 'titular' | 'substituto';
  }) => Promise<boolean>;
  isSubmitting: boolean;
}

export const NewUserForm: React.FC<NewUserFormProps> = ({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    type: '',
    identifier: '',
    password: '',
    confirmPassword: '',
    birth_date: '',
    responsible_id: '',
    supervised_students: [] as string[],
    default_role: 'titular' as 'titular' | 'substituto',
  });
  const [docenteCount, setDocenteCount] = useState<number>(0);
  const [isFirstDocente, setIsFirstDocente] = useState(false);
  const isMobile = useIsMobile();

  // Verificar se é o primeiro docente
  useEffect(() => {
    if (formData.type === 'Docente' && open) {
      fetchDocenteCount();
    }
  }, [formData.type, open]);

  const fetchDocenteCount = async () => {
    const { count } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .eq('type', 'Docente');
    
    setDocenteCount(count || 0);
    setIsFirstDocente(count === 0);
    
    // Se é o primeiro docente, forçar titular
    if (count === 0) {
      setFormData(prev => ({ ...prev, default_role: 'titular' }));
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (value: string) => {
    setFormData(prev => ({ ...prev, type: value, responsible_id: '', supervised_students: [] }));
  };

  const handleResponsibleChange = (value: string) => {
    setFormData(prev => ({ ...prev, responsible_id: value }));
  };

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = parseISO(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const isMinor = formData.birth_date ? calculateAge(formData.birth_date) < 18 : false;
  const isStudent = formData.type === 'Estudante';
  const isResponsible = formData.type === 'Responsável';
  const isDocente = formData.type === 'Docente';

  const handleSubmit = async () => {
    if (formData.password !== formData.confirmPassword) {
      return;
    }
    
    const success = await onSubmit({
      name: formData.name,
      type: formData.type,
      identifier: formData.identifier,
      email: formData.email,
      password: formData.password,
      birth_date: formData.birth_date || undefined,
      responsible_id: formData.responsible_id || undefined,
      supervised_students: formData.supervised_students.length > 0 ? formData.supervised_students : undefined,
      default_role: formData.type === 'Docente' ? formData.default_role : undefined
    });
    
    if (success) {
      setFormData({
        name: '',
        email: '',
        type: '',
        identifier: '',
        password: '',
        confirmPassword: '',
        birth_date: '',
        responsible_id: '',
        supervised_students: [],
        default_role: 'titular',
      });
      onOpenChange(false);
    }
  };

  const isFormValid = formData.name && formData.email && formData.type && 
                     formData.identifier && formData.password && 
                     formData.password === formData.confirmPassword;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${isMobile ? 'w-[95vw] max-w-[95vw]' : 'sm:max-w-md'} overflow-y-auto max-h-[85vh]`}>
        <DialogHeader>
          <DialogTitle className={isMobile ? 'text-base' : 'text-lg'}>Adicionar Novo Usuário</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="name" className={isMobile ? 'text-sm' : ''}>Nome Completo</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className={isMobile ? 'text-sm' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className={isMobile ? 'text-sm' : ''}>E-mail</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              className={isMobile ? 'text-sm' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type" className={isMobile ? 'text-sm' : ''}>Tipo de Usuário</Label>
            <Select value={formData.type} onValueChange={handleTypeChange}>
              <SelectTrigger className={isMobile ? 'text-sm' : ''}>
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

          {isStudent && (
            <Alert variant="default" className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
              <InfoIcon className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
                💡 Estudantes menores de 18 anos precisam de um responsável vinculado. Preencha a data de nascimento para verificar.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="password" className={isMobile ? 'text-sm' : ''}>Senha</Label>
            <Input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              className={isMobile ? 'text-sm' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className={isMobile ? 'text-sm' : ''}>Confirmar Senha</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className={isMobile ? 'text-sm' : ''}
            />
            {formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword && (
              <p className="text-sm text-red-500">As senhas não conferem</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="identifier" className={isMobile ? 'text-sm' : ''}>
              {formData.type === 'Estudante' ? 'Matrícula' : 
               formData.type === 'Docente' ? 'Matrícula' :
               formData.type === 'Técnico Administrativo em Educação' ? 'Matrícula' : 'CPF'}
            </Label>
            <Input
              id="identifier"
              name="identifier"
              value={formData.identifier}
              onChange={handleInputChange}
              className={isMobile ? 'text-sm' : ''}
            />
          </div>

          {(formData.type === 'Estudante' || formData.type === 'Responsável' || formData.type === 'Colaborador externo') && (
            <div className="space-y-2">
              <Label htmlFor="birth_date" className={isMobile ? 'text-sm' : ''}>Data de Nascimento</Label>
              <Input
                id="birth_date"
                name="birth_date"
                type="date"
                value={formData.birth_date}
                onChange={handleInputChange}
                className={isMobile ? 'text-sm' : ''}
              />
            </div>
          )}

          {isDocente && (
            <div className="space-y-2">
              <Label className={isMobile ? 'text-sm' : ''}>
                Papel do Docente *
                {isFirstDocente && (
                  <Badge variant="outline" className="ml-2">Primeiro docente - Titular</Badge>
                )}
              </Label>
              {isFirstDocente ? (
                <Alert>
                  <InfoIcon className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    Como este é o primeiro docente cadastrado, ele será automaticamente definido como <strong>Titular</strong>.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="default_role"
                      value="titular"
                      checked={formData.default_role === 'titular'}
                      onChange={() => setFormData(prev => ({ ...prev, default_role: 'titular' }))}
                      className="cursor-pointer"
                    />
                    <span className="text-sm">Titular</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="default_role"
                      value="substituto"
                      checked={formData.default_role === 'substituto'}
                      onChange={() => setFormData(prev => ({ ...prev, default_role: 'substituto' }))}
                      className="cursor-pointer"
                    />
                    <span className="text-sm">Substituto</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {isStudent && isMinor && (
            <>
              <Alert className="bg-amber-50 dark:bg-amber-950/20 border-amber-200">
                <InfoIcon className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-sm text-amber-800 dark:text-amber-200">
                  ⚠️ Este estudante tem menos de 18 anos. É recomendado vincular um responsável agora, mas você pode fazer isso depois em "Gerenciar Vínculos".
                </AlertDescription>
              </Alert>
              <div className="space-y-2">
                <Label className={isMobile ? 'text-sm' : ''}>
                  Responsável (Opcional)
                  <span className="text-xs text-muted-foreground ml-2">Pode vincular posteriormente</span>
                </Label>
                <ResponsibleSelector
                  value={formData.responsible_id}
                  onChange={handleResponsibleChange}
                  className={isMobile ? 'text-sm' : ''}
                />
              </div>
            </>
          )}

          {isResponsible && (
            <>
              <Alert>
                <InfoIcon className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  Como responsável, você pode vincular estudantes menores de 18 anos.
                </AlertDescription>
              </Alert>
              <MinorStudentSelector
                value={formData.supervised_students}
                onChange={(students) => setFormData(prev => ({ ...prev, supervised_students: students }))}
                className={isMobile ? 'text-sm' : ''}
              />
            </>
          )}
        </div>

        <DialogFooter className={isMobile ? 'flex-col space-y-2' : ''}>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className={isMobile ? 'w-full' : ''}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting || !isFormValid}
            className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full' : ''}`}
          >
            {isSubmitting ? "Criando..." : "Criar Usuário"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
