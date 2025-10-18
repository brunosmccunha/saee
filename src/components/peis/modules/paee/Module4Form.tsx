import React from 'react';

interface Module4FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module4Form: React.FC<Module4FormProps> = ({ data, onSave }) => {
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Módulo 4: Recursos de acessibilidade - Em desenvolvimento
      </p>
    </div>
  );
};
