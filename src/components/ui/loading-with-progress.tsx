import { useProgressiveLoading } from "@/hooks/useProgressiveLoading";
import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";

interface LoadingWithProgressProps {
  message?: string;
  subMessage?: string;
}

export const LoadingWithProgress = ({ 
  message = "Carregando", 
  subMessage 
}: LoadingWithProgressProps) => {
  const { progress, message: autoMessage } = useProgressiveLoading();

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center space-y-6 max-w-md w-full px-4">
        <div className="relative">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-foreground">{message}</h2>
          <p className="text-sm text-muted-foreground">{subMessage || autoMessage}</p>
        </div>

        <div className="space-y-3">
          <Progress value={progress} className="h-3" />
          <p className="text-3xl font-bold text-primary">{Math.round(progress)}%</p>
        </div>

        {progress > 80 && (
          <p className="text-xs text-muted-foreground animate-pulse">
            Finalizando carregamento...
          </p>
        )}
      </div>
    </div>
  );
};
