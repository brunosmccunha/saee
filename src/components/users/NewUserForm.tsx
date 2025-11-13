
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
import { InfoIcon, Copy, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { parseISO } from 'date-fns';
import { generateTemporaryPassword } from '@/utils/passwordGenerator';
import { useToast } from '@/hooks/use-toast';
import { useEmailValidation } from '@/hooks/useEmailValidation';
import { cn } from '@/lib/utils';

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
    force_password_change?: boolean;
    last_password_reset?: string;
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
    birth_date: '',
    responsible_id: '',
    supervised_students: [] as string[],
    default_role: 'titular' as 'titular' | 'substituto',
  });
  const [docenteCount, setDocenteCount] = useState<number>(0);
  const [isFirstDocente, setIsFirstDocente] = useState(false);
  const [tempPassword, setTempPassword] = useState<string>('');
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { isValid: isEmailValid, error: emailError, isChecking: isCheckingEmail, validateEmail, clearValidation } = useEmailValidation();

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
    
    // Validar e-mail em tempo real
    if (name === 'email') {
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
    // Gerar senha temporária
    const generatedPassword = generateTemporaryPassword();
    setTempPassword(generatedPassword);
    
    const success = await onSubmit({
      name: formData.name,
      type: formData.type,
      identifier: formData.identifier,
      email: formData.email,
      password: generatedPassword,
      birth_date: formData.birth_date || undefined,
      responsible_id: formData.responsible_id || undefined,
      supervised_students: formData.supervised_students.length > 0 ? formData.supervised_students : undefined,
      default_role: formData.type === 'Docente' ? formData.default_role : undefined,
      force_password_change: true,
      last_password_reset: new Date().toISOString()
    });
    
    if (success) {
      setShowPasswordDialog(true);
      setFormData({
        name: '',
        email: '',
        type: '',
        identifier: '',
        birth_date: '',
        responsible_id: '',
        supervised_students: [],
        default_role: 'titular',
      });
    }
  };

  const handleClosePasswordDialog = () => {
    setShowPasswordDialog(false);
    setTempPassword('');
    onOpenChange(false);
  };

  const isFormValid = formData.name && formData.email && formData.type && formData.identifier && isEmailValid && !isCheckingEmail;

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

          {isStudent && (
            <Alert variant="default" className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
              <InfoIcon className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
                💡 Estudantes menores de 18 anos precisam de um responsável vinculado. Preencha a data de nascimento para verificar.
              </AlertDescription>
            </Alert>
          )}

          <Alert className="bg-green-50 dark:bg-green-950/20 border-green-200">
            <InfoIcon className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-sm text-green-800 dark:text-green-200">
              🔐 Uma senha temporária será gerada automaticamente. O usuário deverá alterá-la no primeiro acesso.
            </AlertDescription>
          </Alert>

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

      {/* Dialog de senha temporária */}
      <Dialog open={showPasswordDialog} onOpenChange={handleClosePasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>✅ Usuário Criado com Sucesso</DialogTitle>
          </DialogHeader>
          
          <Alert className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
            <InfoIcon className="h-4 w-4 text-blue-600" />
            <AlertDescription>
              <p className="font-semibold mb-2">Senha Temporária Gerada:</p>
              <div className="flex items-center gap-2 bg-background p-3 rounded border">
                <code className="text-lg font-mono flex-1">{tempPassword}</code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(tempPassword);
                    toast({ title: "Senha copiada!" });
                  }}
                >
                  <Copy className="h-4 w-4 mr-1" /> Copiar
                </Button>
              </div>
              <p className="text-sm mt-3 text-amber-700 dark:text-amber-400">
                ⚠️ <strong>IMPORTANTE:</strong> Anote ou copie esta senha e repasse ao usuário.
                Esta é a única vez que ela será exibida.
              </p>
              <p className="text-sm mt-2">
                O usuário será <strong>obrigado</strong> a criar uma nova senha no primeiro acesso.
              </p>
            </AlertDescription>
          </Alert>
          
          <DialogFooter>
            <Button onClick={handleClosePasswordDialog}>
              Entendi, fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};
