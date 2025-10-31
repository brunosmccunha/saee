import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Eye, Pencil, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const PAEEPEIs: React.FC = () => {
  const { paee_id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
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
          course:courses!peis_course_id_fkey(name),
          coordinator:users!peis_coordinator_id_fkey(name)
        `)
        .eq('paee_id', paee_id);

      setPeis(peisData || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReauthorization = async () => {
    try {
      const { error } = await supabase
        .from('paees')
        .update({
          authorization_status: 'pending',
          requires_reauthorization: false,
          last_authorization_change: new Date().toISOString()
        })
        .eq('id', paee_id);

      if (error) throw error;

      toast({
        title: 'Re-solicitação enviada',
        description: `${paeeData?.student?.name} será notificado para autorizar novamente.`
      });

      // Recarregar dados
      fetchData();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao solicitar novamente',
        description: error.message
      });
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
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

          {/* Botão de re-solicitação se autorização foi negada */}
          {paeeData?.authorization_status === 'denied' && (
            <div className="flex items-center gap-2">
              <Badge variant="destructive">Autorização Negada</Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRequestReauthorization}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Solicitar Novamente
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {peis.map(pei => (
            <Card key={pei.id} className="hover:shadow-md transition-shadow flex flex-col overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-base line-clamp-2">{pei.course?.name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {pei.turno} · {pei.school_semester}
                    </p>
                  </div>
                  <Badge 
                    variant={
                      pei.status === 'Finalizado' ? 'default' :
                      pei.status === 'Em elaboração' ? 'secondary' :
                      'outline'
                    }
                    className="shrink-0"
                  >
                    {pei.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between space-y-3">
                <div className="text-sm">
                  <p className="text-muted-foreground text-xs">Coordenador</p>
                  <p className="font-medium truncate">{pei.coordinator?.name || 'Não atribuído'}</p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate(`/pei-consolidated/${pei.id}`)}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    Visualizar
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => navigate(`/pei-modules/${pei.id}`)}
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Editar
                  </Button>
                </div>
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
