import React, { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUsers } from '@/hooks/useUsers';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';

interface ResponsibleSelectorProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
}

export const ResponsibleSelector: React.FC<ResponsibleSelectorProps> = ({
  value,
  onChange,
  required = false,
  className = ''
}) => {
  const { fetchResponsibles } = useUsers();
  const [responsibles, setResponsibles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResponsibles = async () => {
      setLoading(true);
      const data = await fetchResponsibles();
      setResponsibles(data);
      setLoading(false);
    };
    
    loadResponsibles();
  }, []);

  if (loading) {
    return (
      <div className="space-y-2">
        <Label>Responsável {required && '*'}</Label>
        <div className="text-sm text-muted-foreground">Carregando responsáveis...</div>
      </div>
    );
  }

  if (responsibles.length === 0) {
    return (
      <div className="space-y-2">
        <Label>Responsável {required && '*'}</Label>
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Nenhum responsável cadastrado. Cadastre um usuário do tipo "Responsável" primeiro.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <Label>Responsável {required && '*'}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Selecione o responsável" />
        </SelectTrigger>
        <SelectContent>
          {responsibles.map((resp) => (
            <SelectItem key={resp.id} value={resp.id}>
              {resp.name} - {resp.identifier}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
