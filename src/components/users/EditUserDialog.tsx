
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
import { User } from '@/hooks/useUsers';
import { useIsMobile } from '@/hooks/use-mobile';
import { ResponsibleSelector } from './ResponsibleSelector';
import { MinorStudentSelector } from './MinorStudentSelector';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, CheckCircle2, XCircle, Loader2, AlertTriangle } from 'lucide-react';
import { UserBondsManager } from './UserBondsManager';
import { parseISO } from 'date-fns';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useEmailValidation } from '@/hooks/useEmailValidation';
import { cn } from '@/lib/utils';

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onSave: (userData: Partial<User>) => Promise<boolean>;
  isSubmitting: boolean;
}

export const EditUserDialog: React.FC<EditUserDialogProps> = ({
  open,
  onOpenChange,
  user,
  onSave,
  isSubmitting
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    type: '',
    identifier: '',
    birth_date: '',
    responsible_id: '',
    supervised_students: [] as string[],
    default_role: 'titular' as 'titular' | 'substituto',
  });
  const isMobile = useIsMobile();
  const { isValid: isEmailValid, error: emailError, isChecking: isCheckingEmail, validateEmail, clearValidation } = useEmailValidation(user?.email);
  const [emailChanged, setEmailChanged] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        type: user.type,
        identifier: user.identifier,
        birth_date: user.birth_date || '',
        responsible_id: user.responsible_id || '',
        supervised_students: [],
        default_role: user.default_role || 'titular',
      });
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Validar e-mail em tempo real e detectar mudança
    if (name === 'email') {
      const hasChanged = user && value.toLowerCase() !== user.email.toLowerCase();
      setEmailChanged(hasChanged);
      
      if (value.trim() === '') {
        clearValidation();
      } else {
        validateEmail(value);
      }
    }
  };

  const handleTypeChange = (value: string) => {
    setFormData(prev => ({ ...prev, type: value, responsible_id: '', supervised_students: [] }));
  };

  const handleResponsibleChange = (value: string) => {
    setFormData(prev => ({ ...prev, responsible_id: value }));
  };

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return 18;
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
    if (!user) return;
    
    const success = await onSave({
      id: user.id,
      name: formData.name,
      email: formData.email,
      type: formData.type,
      identifier: formData.identifier,
      birth_date: formData.birth_date && formData.birth_date.trim() !== '' ? formData.birth_date : null,
      responsible_id: formData.responsible_id && formData.responsible_id.trim() !== '' ? formData.responsible_id : null,
      default_role: formData.type === 'Docente' ? formData.default_role : undefined,
    });
    
    if (success) {
      onOpenChange(false);
    }
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${isMobile ? 'w-[95vw] max-w-[95vw] max-h-[90vh]' : 'sm:max-w-2xl max-h-[85vh]'} overflow-y-auto`}>
        <DialogHeader>
          <DialogTitle className={isMobile ? 'text-base' : 'text-lg'}>Editar Usuário</DialogTitle>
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
            <Label htmlFor="email" className={isMobile ? 'text-sm' : ''}>E-mail *</Label>
            <div className="relative">
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                onBlur={() => formData.email && validateEmail(formData.email)}
                className={cn(
                  isMobile ? 'text-sm' : '',
                  emailError && formData.email && 'border-destructive focus-visible:ring-destructive',
                  isEmailValid && formData.email && !isCheckingEmail && 'border-green-500 focus-visible:ring-green-500'
                )}
              />
              {formData.email && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {isCheckingEmail && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                  {!isCheckingEmail && isEmailValid && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                  {!isCheckingEmail && emailError && <XCircle className="h-4 w-4 text-destructive" />}
                </div>
              )}
            </div>
            {emailChanged && (
              <Alert className="bg-amber-50 dark:bg-amber-950/20 border-amber-200">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-sm text-amber-800 dark:text-amber-200">
                  ⚠️ Alterar o e-mail afetará o login do usuário. Confirme que o novo e-mail está correto.
                </AlertDescription>
              </Alert>
            )}
            {emailError && formData.email && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <XCircle className="h-3 w-3" />
                {emailError}
              </p>
            )}
            {isCheckingEmail && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Loader2 className="h-3 w-3 animate-spin" />
                Verificando disponibilidade...
              </p>
            )}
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

          {isDocente && (
            <div className="space-y-2">
              <Label className={isMobile ? 'text-sm' : ''}>Papel do Docente *</Label>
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
            </div>
          )}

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

          {isStudent && isMinor && (
            <>
              <Alert>
                <InfoIcon className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  Estudante menor de 18 anos. É necessário vincular um responsável.
                </AlertDescription>
              </Alert>
              <ResponsibleSelector
                value={formData.responsible_id}
                onChange={handleResponsibleChange}
                required
                className={isMobile ? 'text-sm' : ''}
              />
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

          <Separator className="my-4" />

          <UserBondsManager userId={user.id} />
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
            disabled={isSubmitting || !isEmailValid || isCheckingEmail}
            className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full' : ''}`}
          >
            {isSubmitting ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
