import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Edit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';

interface ConsolidatedHeaderProps {
  title: string;
  studentName?: string;
  studentIdentifier?: string;
  courseName?: string;
  status?: string;
  period?: string;
  turno?: string;
  onEdit?: () => void;
}

export const ConsolidatedHeader: React.FC<ConsolidatedHeaderProps> = ({
  title,
  studentName,
  studentIdentifier,
  courseName,
  status,
  period,
  turno,
  onEdit
}) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'Em elaboração':
        return 'bg-yellow-500';
      case 'Concluído':
        return 'bg-green-500';
      case 'Em revisão':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-4 print:space-y-2">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <Button
          variant="outline"
          size={isMobile ? "sm" : "default"}
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className={isMobile ? "h-3 w-3 mr-1" : "h-4 w-4 mr-2"} />
          Voltar
        </Button>
        {onEdit && (
          <Button
            variant="default"
            size={isMobile ? "sm" : "default"}
            onClick={onEdit}
          >
            <Edit className={isMobile ? "h-3 w-3 mr-1" : "h-4 w-4 mr-2"} />
            Editar
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className={isMobile ? "pb-3" : ""}>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle className={isMobile ? "text-lg" : "text-2xl"}>{title}</CardTitle>
            {status && (
              <Badge className={`${getStatusColor(status)} text-white ${isMobile ? "text-xs" : ""}`}>
                {status}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {studentName && (
            <div className={`grid ${isMobile ? "grid-cols-1 gap-2" : "grid-cols-2 gap-4"}`}>
              <div>
                <p className={`text-muted-foreground ${isMobile ? "text-xs" : "text-sm"}`}>Estudante</p>
                <p className={`font-semibold ${isMobile ? "text-sm" : "text-base"}`}>{studentName}</p>
              </div>
              {studentIdentifier && (
                <div>
                  <p className={`text-muted-foreground ${isMobile ? "text-xs" : "text-sm"}`}>Matrícula</p>
                  <p className={`font-semibold ${isMobile ? "text-sm" : "text-base"}`}>{studentIdentifier}</p>
                </div>
              )}
            </div>
          )}
          {(courseName || period || turno) && (
            <div className={`grid ${isMobile ? "grid-cols-1 gap-2" : "grid-cols-3 gap-4"}`}>
              {courseName && (
                <div>
                  <p className={`text-muted-foreground ${isMobile ? "text-xs" : "text-sm"}`}>Curso</p>
                  <p className={`font-semibold ${isMobile ? "text-sm" : "text-base"}`}>{courseName}</p>
                </div>
              )}
              {period && (
                <div>
                  <p className={`text-muted-foreground ${isMobile ? "text-xs" : "text-sm"}`}>Período</p>
                  <p className={`font-semibold ${isMobile ? "text-sm" : "text-base"}`}>{period}</p>
                </div>
              )}
              {turno && (
                <div>
                  <p className={`text-muted-foreground ${isMobile ? "text-xs" : "text-sm"}`}>Turno</p>
                  <p className={`font-semibold ${isMobile ? "text-sm" : "text-base"}`}>{turno}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
