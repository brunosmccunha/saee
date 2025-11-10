import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Pencil, User, GraduationCap, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface ConsolidatedHeaderProps {
  title: string;
  studentName?: string;
  studentIdentifier?: string;
  courseName?: string;
  status?: string;
  period?: string;
  turno?: string;
  onEdit?: () => void;
  onBack?: () => void;
  quickActions?: React.ReactNode;
}

export const ConsolidatedHeader: React.FC<ConsolidatedHeaderProps> = ({
  title,
  studentName,
  studentIdentifier,
  courseName,
  status,
  period,
  turno,
  onEdit,
  onBack,
  quickActions
}) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'Em elaboração':
        return 'bg-yellow-500 text-white';
      case 'Concluído':
      case 'concluído':
        return 'bg-green-500 text-white';
      case 'Em revisão':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getInitials = (name: string) => {
    return name
      ?.split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'ST';
  };

  return (
    <Card className="overflow-hidden border-primary/20 shadow-lg">
      <div className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-b">
        <CardHeader className={`${isMobile ? "pb-3" : "pb-4"}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 flex-1 min-w-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                className="shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              
              <div className="flex-1 min-w-0">
                <h1 className={`font-bold text-primary ${isMobile ? "text-lg" : "text-2xl"}`}>
                  {title}
                </h1>
                {status && (
                  <Badge 
                    className={`mt-2 ${getStatusColor(status)}`}
                  >
                    {status}
                  </Badge>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {quickActions}
              {onEdit && (
                <Button
                  onClick={onEdit}
                  size={isMobile ? "sm" : "default"}
                  variant="outline"
                  className="shrink-0 border-primary/20 hover:bg-primary/5"
                >
                  <Pencil className={`${isMobile ? "h-3 w-3" : "h-4 w-4 mr-2"}`} />
                  {!isMobile && "Editar"}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </div>

      <CardContent className={`${isMobile ? "space-y-3 pt-4" : "space-y-4 pt-6"}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {studentName && (
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg border border-border/50">
              <Avatar className="h-10 w-10 border-2 border-primary/20">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {getInitials(studentName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                  <User className="h-3 w-3" />
                  <span>Estudante</span>
                </div>
                <p className={`font-semibold truncate ${isMobile ? "text-sm" : ""}`}>
                  {studentName}
                </p>
                {studentIdentifier && (
                  <p className={`text-muted-foreground ${isMobile ? "text-xs" : "text-sm"}`}>
                    Mat: {studentIdentifier}
                  </p>
                )}
              </div>
            </div>
          )}

          {courseName && (
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg border border-border/50">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                  <GraduationCap className="h-3 w-3" />
                  <span>Curso</span>
                </div>
                <p className={`font-semibold truncate ${isMobile ? "text-sm" : ""}`}>
                  {courseName}
                </p>
              </div>
            </div>
          )}

          {(period || turno) && (
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg border border-border/50 md:col-span-2">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 flex flex-wrap gap-4">
                {period && (
                  <div>
                    <p className="text-muted-foreground text-xs">Período</p>
                    <p className={`font-semibold ${isMobile ? "text-sm" : ""}`}>{period}</p>
                  </div>
                )}
                {turno && (
                  <div>
                    <p className="text-muted-foreground text-xs">Turno</p>
                    <p className={`font-semibold ${isMobile ? "text-sm" : ""}`}>{turno}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
