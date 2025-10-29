import React, { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { useUsers } from '@/hooks/useUsers';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, Check, ChevronsUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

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
  const [open, setOpen] = useState(false);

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
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {value
              ? responsibles.find((resp) => resp.id === value)?.name
              : "Selecione o responsável..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar por nome ou matrícula..." />
            <CommandList>
              <CommandEmpty>Nenhum responsável encontrado.</CommandEmpty>
              <CommandGroup>
                {responsibles.map((resp) => (
                  <CommandItem
                    key={resp.id}
                    value={`${resp.name} ${resp.identifier}`}
                    onSelect={() => {
                      onChange(resp.id);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === resp.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">{resp.name}</span>
                      <span className="text-xs text-muted-foreground">{resp.identifier}</span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};
