import React from 'react';
import { Input } from '@/components/ui/input';
import { formatDateBR, parseDateBR } from '@/lib/dateUtils';

interface DateInputBRProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  value?: string; // Formato yyyy-MM-dd
  onChange?: (value: string) => void; // Retorna yyyy-MM-dd
}

export const DateInputBR = React.forwardRef<HTMLInputElement, DateInputBRProps>(
  ({ value, onChange, ...props }, ref) => {
    const [displayValue, setDisplayValue] = React.useState('');

    // Sincroniza valor interno (yyyy-MM-dd) com exibição (dd/MM/yyyy)
    React.useEffect(() => {
      if (value) {
        setDisplayValue(formatDateBR(value));
      } else {
        setDisplayValue('');
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let input = e.target.value.replace(/\D/g, ''); // Remove não-dígitos

      // Formata automaticamente enquanto digita: dd/MM/yyyy
      if (input.length >= 2) {
        input = input.slice(0, 2) + '/' + input.slice(2);
      }
      if (input.length >= 5) {
        input = input.slice(0, 5) + '/' + input.slice(5, 9);
      }

      setDisplayValue(input);

      // Se data completa (dd/MM/yyyy), valida e converte para yyyy-MM-dd
      if (input.length === 10) {
        const [day, month, year] = input.split('/');
        const dayNum = parseInt(day);
        const monthNum = parseInt(month);
        const yearNum = parseInt(year);

        // Validação básica
        if (
          dayNum >= 1 && dayNum <= 31 &&
          monthNum >= 1 && monthNum <= 12 &&
          yearNum >= 1900 && yearNum <= 2100
        ) {
          const isoDate = parseDateBR(input); // Converte para yyyy-MM-dd
          onChange?.(isoDate);
        }
      } else if (input.length === 0) {
        onChange?.('');
      }
    };

    return (
      <Input
        ref={ref}
        {...props}
        type="text"
        value={displayValue}
        onChange={handleChange}
        placeholder="dd/mm/aaaa"
        maxLength={10}
      />
    );
  }
);

DateInputBR.displayName = 'DateInputBR';
