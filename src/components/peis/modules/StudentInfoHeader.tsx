import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { User, BookOpen, Clock, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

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
  return (
    <Card className="mb-4 bg-muted/30">
      <CardContent className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <User className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Estudante</p>
              <p className="font-semibold text-sm truncate">{studentName}</p>
              <p className="text-xs text-muted-foreground">Mat. {studentIdentifier}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <BookOpen className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Curso</p>
              <p className="font-semibold text-sm truncate">{courseName}</p>
              {periodNumber && (
                <p className="text-xs text-muted-foreground">
                  {periodNumber}º {periodType === 'year' ? 'Ano' : 'Período'}
                </p>
              )}
            </div>
          </div>

          {turno && (
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Clock className="h-4 w-4 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">Turno</p>
                <Badge variant="outline" className="mt-1">
                  {turno}
                </Badge>
              </div>
            </div>
          )}

          {schoolSemester && (
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Calendar className="h-4 w-4 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">Ano Letivo</p>
                <Badge variant="outline" className="mt-1">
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
