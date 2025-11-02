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
    <Card className="bg-muted/30">
      <CardContent className={isMobile ? "p-2" : "p-3"}>
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 ${isMobile ? "gap-2" : "gap-3"}`}>
          <div className="flex items-start gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <User className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-muted-foreground">Estudante</p>
              <p className="text-xs font-semibold break-words">{studentName}</p>
              <p className="text-[10px] text-muted-foreground">Mat. {studentIdentifier}</p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <BookOpen className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-muted-foreground">Curso</p>
              <p className="text-xs font-semibold break-words">{courseName || 'N/A'}</p>
              {periodNumber && (
                <p className="text-[10px] text-muted-foreground">
                  {periodNumber}º {periodType === 'year' ? 'Ano' : 'Período'}
                </p>
              )}
            </div>
          </div>

          {turno && (
            <div className="flex items-start gap-2">
              <div className="p-1.5 rounded-lg bg-primary/10">
                <Clock className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-muted-foreground">Turno</p>
                <Badge variant="outline" className="mt-1 text-[10px] px-1.5 py-0">
                  {turno}
                </Badge>
              </div>
            </div>
          )}

          {schoolSemester && (
            <div className="flex items-start gap-2">
              <div className="p-1.5 rounded-lg bg-primary/10">
                <Calendar className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-muted-foreground">Ano Letivo</p>
                <Badge variant="outline" className="mt-1 text-[10px] px-1.5 py-0">
                  {schoolSemester}
                </Badge>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
