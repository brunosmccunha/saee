import React from 'react';

interface Module6FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module6Form: React.FC<Module6FormProps> = ({ data, onSave }) => {
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Módulo 6: Observações finais - Em desenvolvimento
      </p>
    </div>
  );
};
