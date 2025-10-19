import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const PAEEPEIs: React.FC = () => {
  const { paee_id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [paeeData, setPaeeData] = useState<any>(null);
  const [peis, setPeis] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, [paee_id]);

  const fetchData = async () => {
    try {
      // Buscar PAEE
      const { data: paee } = await supabase
        .from('paees')
        .select(`
          *,
          student:users!paees_student_id_fkey(name, identifier),
          course_semester:course_semesters(
            semester,
            course_year:course_years(
              year,
              course:courses(name)
            )
          )
        `)
        .eq('id', paee_id)
        .single();

      setPaeeData(paee);

      // Buscar PEIs
      const { data: peisData } = await supabase
        .from('peis')
        .select(`
          *,
          discipline:disciplines(name, code),
          teacher:users!peis_teacher_id_fkey(name)
        `)
        .eq('paee_id', paee_id);

      setPeis(peisData || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/peis')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">PEIs do Estudante</h1>
            <p className="text-muted-foreground">
              {paeeData?.student?.name} - {paeeData?.course_semester?.course_year?.course?.name}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {peis.map(pei => (
            <Card key={pei.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg flex items-start justify-between">
                  <div>
                    <p>{pei.discipline?.name}</p>
                    <p className="text-sm text-muted-foreground font-normal">
                      {pei.discipline?.code}
                    </p>
                  </div>
                  <Badge variant={
                    pei.status === 'Concluído' ? 'default' :
                    pei.status === 'Em elaboração' ? 'secondary' :
                    'outline'
                  }>
                    {pei.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <p className="text-muted-foreground">Docente</p>
                  <p className="font-medium">{pei.teacher?.name || 'Não atribuído'}</p>
                </div>

                <Button
                  className="w-full"
                  onClick={() => navigate(`/peis/${pei.id}`)}
                >
                  <BookOpen className="mr-2 h-4 w-4" />
                  Acessar Módulos
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {peis.length === 0 && !loading && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Nenhum PEI encontrado para este PAEE.
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
};

export default PAEEPEIs;
