
import React from 'react';
import { cn } from '@/lib/utils';

interface AppLogoProps {
  className?: string;
  hideText?: boolean;
}

const AppLogo: React.FC<AppLogoProps> = ({ className, hideText = false }) => {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="bg-brasil-green text-white font-bold rounded p-1 text-lg">SAEE</div>
      {!hideText && (
        <span className="font-semibold text-lg hidden md:block">Sistema para Atendimento Educacional Especializado</span>
      )}
    </div>
  );
};

export default AppLogo;
