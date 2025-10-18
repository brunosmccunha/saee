import React from 'react';

interface Module3FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module3Form: React.FC<Module3FormProps> = ({ data, onSave }) => {
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Módulo 3: Considerações sobre o estudante - Em desenvolvimento
      </p>
    </div>
  );
};
