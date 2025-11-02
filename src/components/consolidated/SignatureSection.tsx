import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useIsMobile } from '@/hooks/use-mobile';

interface Signature {
  user_name: string;
  user_email: string;
  role: string;
  signed_at: string;
}

interface SignatureSectionProps {
  signatures?: Signature[];
  completedAt?: string;
  completedBy?: string;
}

export const SignatureSection: React.FC<SignatureSectionProps> = ({
  signatures,
  completedAt,
  completedBy
}) => {
  const isMobile = useIsMobile();

  if (!signatures?.length && !completedAt) return null;

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      'coordenador': 'Coordenador',
      'docente_titular': 'Docente Titular',
      'docente_substituto': 'Docente Substituto'
    };
    return labels[role] || role;
  };

  return (
    <Card className="border-2 border-primary/30 shadow-lg bg-gradient-to-br from-primary/5 via-background to-background">
      <CardHeader className={`border-b border-primary/10 ${isMobile ? "pb-3" : "pb-4"}`}>
        <CardTitle className={`flex items-center gap-3 ${isMobile ? "text-base" : "text-xl"} font-bold`}>
          <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
            <CheckCircle2 className={`${isMobile ? "h-5 w-5" : "h-6 w-6"} text-primary`} />
          </div>
          <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Assinaturas e Conclusão
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className={`space-y-6 ${isMobile ? "pt-4" : "pt-6"}`}>
        {signatures && signatures.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
              <p className={`font-semibold text-primary ${isMobile ? "text-sm" : ""}`}>
                Assinado por
              </p>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
            </div>
            <div className="space-y-3">
              {signatures.map((sig, index) => (
                <div
                  key={index}
                  className={`group relative p-4 bg-card rounded-lg border border-primary/10 hover:border-primary/30 transition-all duration-200 ${isMobile ? "text-xs" : "text-sm"}`}
                >
                  <div className="absolute top-3 right-3">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex flex-col gap-2 pr-8">
                    <p className="font-semibold text-base">{sig.user_name}</p>
                    <p className="text-muted-foreground text-sm">{sig.user_email}</p>
                    <div className="flex flex-wrap gap-3 mt-1 text-xs">
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-primary/10 rounded-md">
                        <span className="font-medium text-primary">Função:</span>
                        <span>{getRoleLabel(sig.role)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-muted rounded-md">
                        <span className="font-medium">Data:</span>
                        <span>
                          {format(new Date(sig.signed_at), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {completedAt && (
          <div className={`relative overflow-hidden p-5 bg-gradient-to-br from-primary/15 via-primary/10 to-primary/5 rounded-lg border-2 border-primary/20 ${isMobile ? "text-xs" : "text-sm"}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
            <div className="relative space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <p className={`font-bold text-primary ${isMobile ? "text-sm" : "text-base"}`}>
                  Documento Concluído
                </p>
              </div>
              <p className="font-semibold">
                Data: {format(new Date(completedAt), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </p>
              {completedBy && (
                <p className="text-muted-foreground">
                  Finalizado por: <span className="font-medium text-foreground">{completedBy}</span>
                </p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
