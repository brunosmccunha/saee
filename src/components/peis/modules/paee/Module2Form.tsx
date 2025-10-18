import React from 'react';

interface Module2FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module2Form: React.FC<Module2FormProps> = ({ data, onSave }) => {
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Módulo 2: Dados de saúde e desenvolvimento - Em desenvolvimento
      </p>
    </div>
  );
};
