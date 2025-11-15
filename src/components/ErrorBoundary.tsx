import React, { Component, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('🔴 [ErrorBoundary] Erro capturado:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-4 bg-background">
          <AlertCircle className="h-16 w-16 text-destructive" />
          <h2 className="text-2xl font-semibold text-center text-foreground">Erro ao carregar página</h2>
          <p className="text-muted-foreground text-center max-w-md">
            {this.state.error?.message || 'Ocorreu um erro inesperado'}
          </p>
          <div className="flex gap-2 flex-wrap justify-center">
            <Button onClick={() => this.setState({ hasError: false, error: null })}>
              Tentar Novamente
            </Button>
            <Button variant="outline" onClick={() => window.location.href = '/dashboard'}>
              Voltar ao Dashboard
            </Button>
            <Button variant="ghost" onClick={() => window.location.reload()}>
              Recarregar Página Completa
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
