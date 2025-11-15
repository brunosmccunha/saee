interface LoadingWithProgressProps {
  message?: string;
}

export const LoadingWithProgress = ({ message = "Carregando..." }: LoadingWithProgressProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full"></div>
      <p className="text-lg font-medium text-foreground">{message}</p>
    </div>
  );
};
