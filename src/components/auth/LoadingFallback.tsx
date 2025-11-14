export const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-background">
    <div className="text-center space-y-4">
      <div className="relative">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <div className="animate-ping absolute top-0 left-1/2 -translate-x-1/2 rounded-full h-12 w-12 border border-primary/30"></div>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">Carregando dados...</p>
        <p className="text-xs text-muted-foreground">Isso pode levar alguns segundos</p>
      </div>
    </div>
  </div>
);
