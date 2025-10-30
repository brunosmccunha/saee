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
    <Card className="border-primary/20">
      <CardHeader className={isMobile ? "pb-3" : ""}>
        <CardTitle className={`flex items-center gap-2 text-primary ${isMobile ? "text-base" : "text-lg"}`}>
          <CheckCircle2 className={isMobile ? "h-4 w-4" : "h-5 w-5"} />
          Assinaturas e Conclusão
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {signatures && signatures.length > 0 && (
          <div className="space-y-3">
            <p className={`font-semibold ${isMobile ? "text-sm" : ""}`}>Assinado por:</p>
            <div className="space-y-2">
              {signatures.map((sig, index) => (
                <div
                  key={index}
                  className={`flex flex-col gap-1 p-3 bg-muted/50 rounded-lg ${isMobile ? "text-xs" : "text-sm"}`}
                >
                  <p className="font-medium">{sig.user_name}</p>
                  <p className="text-muted-foreground">{sig.user_email}</p>
                  <div className={`flex ${isMobile ? "flex-col gap-1" : "gap-4"} text-xs text-muted-foreground`}>
                    <span>Função: {getRoleLabel(sig.role)}</span>
                    <span>
                      Data: {format(new Date(sig.signed_at), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {completedAt && (
          <div className={`p-3 bg-primary/10 rounded-lg ${isMobile ? "text-xs" : "text-sm"}`}>
            <p className="font-semibold text-primary">
              Documento concluído em:{' '}
              {format(new Date(completedAt), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </p>
            {completedBy && (
              <p className="text-muted-foreground mt-1">Concluído por: {completedBy}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
