import React from 'react';

interface Module5FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module5Form: React.FC<Module5FormProps> = ({ data, onSave }) => {
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Módulo 5: Equipe responsável - Em desenvolvimento
      </p>
    </div>
  );
};
