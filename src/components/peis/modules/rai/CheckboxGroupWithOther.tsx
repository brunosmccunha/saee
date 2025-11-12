import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CheckboxOption {
  value: string;
  label: string;
}

interface CheckboxGroupWithOtherProps {
  options: CheckboxOption[];
  value: Record<string, boolean>;
  outrosTexto?: string;
  onChange: (value: Record<string, boolean>, outrosTexto?: string) => void;
  groupName: string;
}

export function CheckboxGroupWithOther({
  options,
  value = {},
  outrosTexto = '',
  onChange,
  groupName
}: CheckboxGroupWithOtherProps) {
  const handleCheckboxChange = (optionValue: string, checked: boolean) => {
    const newValue = { ...value, [optionValue]: checked };
    onChange(newValue, outrosTexto);
  };

  const handleOutrosTextoChange = (text: string) => {
    onChange(value, text);
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {options.map((option) => (
          <div key={option.value} className="flex items-center space-x-2">
            <Checkbox
              id={`${groupName}-${option.value}`}
              checked={value[option.value] || false}
              onCheckedChange={(checked) => 
                handleCheckboxChange(option.value, checked as boolean)
              }
            />
            <Label
              htmlFor={`${groupName}-${option.value}`}
              className="font-normal cursor-pointer text-sm"
            >
              {option.label}
            </Label>
          </div>
        ))}
      </div>
      
      {value.outros && (
        <div className="mt-3">
          <Label htmlFor={`${groupName}-outros-texto`} className="text-sm">
            Especifique outros:
          </Label>
          <Input
            id={`${groupName}-outros-texto`}
            value={outrosTexto}
            onChange={(e) => handleOutrosTextoChange(e.target.value)}
            placeholder="Digite aqui..."
            className="mt-1"
          />
        </div>
      )}
    </div>
  );
}
