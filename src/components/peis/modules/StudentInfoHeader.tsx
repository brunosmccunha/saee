import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { User, BookOpen, Clock, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useIsMobile } from '@/hooks/use-mobile';

interface StudentInfoHeaderProps {
  studentName: string;
  studentIdentifier: string;
  courseName: string;
  periodNumber?: number;
  periodType?: 'year' | 'period';
  turno?: string;
  schoolYear?: number;
  schoolSemester?: string;
}

export function StudentInfoHeader({
  studentName,
  studentIdentifier,
  courseName,
  periodNumber,
  periodType,
  turno,
  schoolYear,
  schoolSemester
}: StudentInfoHeaderProps) {
  const isMobile = useIsMobile();
  
  console.log('[StudentInfoHeader] Received props:', {
    studentName,
    studentIdentifier,
    courseName,
    periodNumber,
    periodType,
    turno,
    schoolYear,
    schoolSemester
  });

  return (
    <div className="sticky top-[136px] z-30 bg-background mb-4">
      <Card className="bg-muted/30">
        <CardContent className={isMobile ? "p-3" : "p-4"}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="flex items-start gap-2 sm:gap-3">
            <div className={`p-2 rounded-lg bg-primary/10 ${isMobile ? 'p-1.5' : 'p-2'}`}>
              <User className={isMobile ? "h-3.5 w-3.5 text-primary" : "h-4 w-4 text-primary"} />
            </div>
            <div className="min-w-0 flex-1">
              <p className={isMobile ? "text-[10px] text-muted-foreground" : "text-xs text-muted-foreground"}>Estudante</p>
              <p className={`font-semibold break-words ${isMobile ? 'text-xs' : 'text-sm'}`}>{studentName}</p>
              <p className={isMobile ? "text-[10px] text-muted-foreground" : "text-xs text-muted-foreground"}>Mat. {studentIdentifier}</p>
            </div>
          </div>

          <div className="flex items-start gap-2 sm:gap-3">
            <div className={`p-2 rounded-lg bg-primary/10 ${isMobile ? 'p-1.5' : 'p-2'}`}>
              <BookOpen className={isMobile ? "h-3.5 w-3.5 text-primary" : "h-4 w-4 text-primary"} />
            </div>
            <div className="min-w-0 flex-1">
              <p className={isMobile ? "text-[10px] text-muted-foreground" : "text-xs text-muted-foreground"}>Curso</p>
              <p className={`font-semibold break-words ${isMobile ? 'text-xs' : 'text-sm'}`}>{courseName || 'N/A'}</p>
              {periodNumber && (
                <p className={isMobile ? "text-[10px] text-muted-foreground" : "text-xs text-muted-foreground"}>
                  {periodNumber}º {periodType === 'year' ? 'Ano' : 'Período'}
                </p>
              )}
            </div>
          </div>

          {turno && (
            <div className="flex items-start gap-2 sm:gap-3">
              <div className={`p-2 rounded-lg bg-primary/10 ${isMobile ? 'p-1.5' : 'p-2'}`}>
                <Clock className={isMobile ? "h-3.5 w-3.5 text-primary" : "h-4 w-4 text-primary"} />
              </div>
              <div className="min-w-0 flex-1">
                <p className={isMobile ? "text-[10px] text-muted-foreground" : "text-xs text-muted-foreground"}>Turno</p>
                <Badge variant="outline" className={`mt-1 ${isMobile ? 'text-[10px] px-1.5 py-0' : ''}`}>
                  {turno}
                </Badge>
              </div>
            </div>
          )}

          {schoolSemester && (
            <div className="flex items-start gap-2 sm:gap-3">
              <div className={`p-2 rounded-lg bg-primary/10 ${isMobile ? 'p-1.5' : 'p-2'}`}>
                <Calendar className={isMobile ? "h-3.5 w-3.5 text-primary" : "h-4 w-4 text-primary"} />
              </div>
              <div className="min-w-0 flex-1">
                <p className={isMobile ? "text-[10px] text-muted-foreground" : "text-xs text-muted-foreground"}>Ano Letivo</p>
                <Badge variant="outline" className={`mt-1 ${isMobile ? 'text-[10px] px-1.5 py-0' : ''}`}>
                  {schoolSemester}
                </Badge>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
    </div>
  );
}
