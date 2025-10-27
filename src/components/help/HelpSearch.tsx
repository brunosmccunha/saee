import React from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

interface HelpSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export const HelpSearch: React.FC<HelpSearchProps> = ({ value, onChange }) => {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
      <Input
        type="text"
        placeholder="Buscar por funcionalidade, palavra-chave..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-10 pr-4 py-6 text-base"
      />
    </div>
  );
};
