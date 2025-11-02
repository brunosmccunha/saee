import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { GraduationCap, Download } from 'lucide-react';
import { useCourses } from '@/hooks/useCourses';
import { useReports } from '@/hooks/useReports';
import { useToast } from '@/hooks/use-toast';
import { generateCoursePDF } from '@/utils/pdfExport';

export function CourseReport() {
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const { courses } = useCourses();
  const { fetchCourseReport, loading } = useReports();
  const { toast } = useToast();

  const handleGenerateReport = async () => {
    if (!selectedCourseId) {
      toast({
        variant: "destructive",
        title: "Selecione um curso",
        description: "Por favor, selecione um curso para gerar o relatório."
      });
      return;
    }

    const data = await fetchCourseReport(selectedCourseId);
    if (data) {
      console.log('Relatório do curso:', data);
      generateCoursePDF(data);
      toast({
        title: "PDF gerado com sucesso!",
        description: "O relatório do curso foi baixado."
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Relatório por Curso
        </CardTitle>
        <CardDescription>
          Planos Educacionais Individualizados (PEIs) de cada curso, agrupados por períodos
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Selecionar Curso</label>
          <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
            <SelectTrigger>
              <SelectValue placeholder="Escolha um curso..." />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button 
          onClick={handleGenerateReport} 
          disabled={loading || !selectedCourseId}
          className="w-full"
        >
          <Download className="h-4 w-4 mr-2" />
          {loading ? 'Gerando...' : 'Gerar Relatório'}
        </Button>
      </CardContent>
    </Card>
  );
}
