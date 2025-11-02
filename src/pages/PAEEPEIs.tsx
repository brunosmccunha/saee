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
      const { data: paee, error: paeeError } = await supabase
        .from('paees')
        .select(`
          *,
          student:users!paees_student_id_fkey(name, identifier)
        `)
        .eq('id', paee_id)
        .single();

      if (paeeError) {
        console.error('Erro ao buscar PAEE:', paeeError);
        toast({
          variant: "destructive",
          title: "Erro ao carregar dados do estudante",
          description: paeeError.message
        });
        setLoading(false);
        return;
      }

      setPaeeData(paee);

      // OTIMIZADO: Buscar apenas dados essenciais dos PEIs primeiro
      const { data: peisData, error: peisError } = await supabase
        .from('peis')
        .select(`
          id,
          status,
          turno,
          school_semester,
          course:courses!peis_course_id_fkey(
            name,
            coordenador:users!courses_coordenador_id_fkey(name)
          )
        `)
        .eq('paee_id', paee_id);

      if (peisError) {
        toast({
          variant: "destructive",
          title: "Erro ao carregar PEIs",
          description: peisError.message
        });
        throw peisError;
      }

      if (!peisData || peisData.length === 0) {
        setPeis([]);
        setLoading(false);
        return;
      }

      // OTIMIZADO: Buscar disciplinas e PEAs em batch usando IN
      const peiIds = peisData.map(p => p.id);
      
      const { data: peiDisciplinesData, error: disciplinesError } = await supabase
        .from('pei_disciplines')
        .select(`
          id,
          pei_id,
          discipline:disciplines(id, name),
          peas(
            id,
            status,
            pei_updated_at,
            updated_at,
            teacher:users!peas_teacher_id_fkey(name, email)
          )
        `)
        .in('pei_id', peiIds);

      if (disciplinesError) {
        console.error('Erro ao buscar disciplinas:', disciplinesError);
      }

      // Montar estrutura de dados manualmente
      const enrichedPeis = peisData.map(pei => ({
        ...pei,
        pei_disciplines: (peiDisciplinesData || []).filter(d => d.pei_id === pei.id)
      }));

      setPeis(enrichedPeis);
    } catch (error: any) {
      console.error('Erro ao buscar dados:', error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível carregar os dados. Tente novamente."
      });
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
              onClick={() => navigate('/peis')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">PEIs do Estudante</h1>
              <p className="text-muted-foreground">
                {paeeData?.student?.name} 
                {paeeData?.student?.identifier ? 
                  ` (${paeeData.student.identifier})` : 
                  ' (Matrícula não cadastrada)'
                }
                {peis.length > 0 && ` - ${peis.length} PEI${peis.length > 1 ? 's' : ''} cadastrado${peis.length > 1 ? 's' : ''}`}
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

        <div className="space-y-6">
          {peis.map(pei => {
            const peiDisciplines = (pei as any).pei_disciplines || [];
            const totalPEAs = peiDisciplines.reduce((acc: number, disc: any) => {
              const peasArray = Array.isArray(disc.peas) ? disc.peas : [];
              return acc + peasArray.length;
            }, 0);
            const emElaboracao = peiDisciplines.reduce((acc: number, disc: any) => {
              const peasArray = Array.isArray(disc.peas) ? disc.peas : [];
              return acc + peasArray.filter((p: any) => p.status === 'Em elaboração').length;
            }, 0);
            const concluidos = peiDisciplines.reduce((acc: number, disc: any) => {
              const peasArray = Array.isArray(disc.peas) ? disc.peas : [];
              return acc + peasArray.filter((p: any) => p.status === 'concluído').length;
            }, 0);

            return (
              <Card key={pei.id} className="hover:shadow-md transition-shadow overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-lg line-clamp-2">{pei.course?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {pei.turno} · {pei.school_semester}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Coordenador: {pei.course?.coordenador?.name || 'Não atribuído'}
                      </p>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <Badge 
                        variant={
                          pei.status === 'concluído' ? 'default' :
                          pei.status === 'Em elaboração' ? 'secondary' :
                          'outline'
                        }
                      >
                        {pei.status}
                      </Badge>
                      {totalPEAs > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {totalPEAs} PEA{totalPEAs > 1 ? 's' : ''}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/pei-consolidated/${pei.id}`)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Visualizar PEI
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => navigate(`/pei-modules/${pei.id}`)}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Editar PEI
                    </Button>
                  </div>

                  {/* Listagem de PEAs */}
                  {totalPEAs > 0 && (
                    <div className="border-t pt-3">
                      <p className="text-sm font-semibold mb-2">
                        PEAs das Disciplinas ({emElaboracao} em elaboração, {concluidos} concluídos)
                      </p>
                      <div className="space-y-2">
                        {peiDisciplines.map((disc: any) => {
                          const peasArray = Array.isArray(disc.peas) ? disc.peas : [];
                          if (peasArray.length === 0) return null;
                          
                          return peasArray.map((pea: any) => {
                            const needsReview = pea.pei_updated_at && 
                              new Date(pea.pei_updated_at) > new Date(pea.updated_at);

                            return (
                              <div 
                                key={pea.id} 
                                className={`flex items-center justify-between p-2 rounded-md border ${
                                  needsReview ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/20' : 'bg-muted/50'
                                }`}
                              >
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">
                                    {disc.discipline?.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground truncate">
                                    Docente: {pea.teacher?.name || 'Não atribuído'}
                                  </p>
                                  <div className="flex gap-1 mt-1">
                                    <Badge 
                                      variant={pea.status === 'concluído' ? 'default' : 'secondary'}
                                      className="text-xs"
                                    >
                                      {pea.status}
                                    </Badge>
                                    {needsReview && (
                                      <Badge variant="destructive" className="text-xs">
                                        PEI atualizado
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                <div className="flex gap-1 ml-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => navigate(`/pea-view/${pea.id}`)}
                                  >
                                    <Eye className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => navigate(`/pea-modules/${pea.id}`)}
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            );
                          });
                        })}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {loading && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">Carregando dados do PAEE...</p>
            </CardContent>
          </Card>
        )}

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
