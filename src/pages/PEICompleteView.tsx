import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { usePEICompleteData } from '@/hooks/usePEICompleteData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Eye, Pencil, Loader2, FileText, BookOpen, ClipboardList, ClipboardCheck } from 'lucide-react';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import { Skeleton } from '@/components/ui/skeleton';

const PEICompleteView: React.FC = () => {
  const { pei_id } = useParams();
  const navigate = useNavigate();
  const { pei, paee, student, disciplines, peas, rais, loading } = usePEICompleteData(pei_id);
  const [activeTab, setActiveTab] = useState('pei');

  // Log de debug quando houver erro ao carregar PEI
  React.useEffect(() => {
    if (!loading && !pei) {
      console.error('PEI não encontrado ou erro ao carregar. ID:', pei_id);
    }
  }, [loading, pei, pei_id]);

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6 py-6">
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="h-[500px] w-full" />
        </div>
      </MainLayout>
    );
  }

  if (!pei) {
    return (
      <MainLayout>
        <div className="py-6">
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              PEI não encontrado.
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6 py-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Visualização Completa do PEI</h1>
            <p className="text-muted-foreground">
              {student?.name || 'N/A'} • {pei.course?.name || 'Curso não definido'}
            </p>
          </div>
          <Badge variant={pei.status === 'concluído' ? 'default' : 'secondary'}>
            {pei.status}
          </Badge>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pei" className="gap-2">
              <FileText className="h-4 w-4" />
              Dados do PEI
            </TabsTrigger>
            <TabsTrigger value="disciplines" className="gap-2">
              <ClipboardList className="h-4 w-4" />
              Disciplinas ({disciplines.length})
            </TabsTrigger>
            <TabsTrigger value="peas" className="gap-2">
              <BookOpen className="h-4 w-4" />
              PEAs ({peas.length})
            </TabsTrigger>
            <TabsTrigger value="rais" className="gap-2">
              <ClipboardCheck className="h-4 w-4" />
              RAIs ({rais.length})
            </TabsTrigger>
          </TabsList>

          {/* Aba Dados do PEI */}
          <TabsContent value="pei" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Informações do PEI</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Estudante</p>
                    <p className="text-sm text-muted-foreground">{student?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Matrícula</p>
                    <p className="text-sm text-muted-foreground">{student?.identifier || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Curso</p>
                    <p className="text-sm text-muted-foreground">{pei.course?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Turno</p>
                    <p className="text-sm text-muted-foreground">{pei.turno || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Semestre</p>
                    <p className="text-sm text-muted-foreground">{pei.school_semester}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Coordenador</p>
                    <p className="text-sm text-muted-foreground">{pei.coordinator?.name || 'Não atribuído'}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={() => navigate(`/pei-consolidated/${pei_id}`)}>
                    <Eye className="mr-2 h-4 w-4" />
                    Ver PEI Consolidado
                  </Button>
                  <Button variant="outline" onClick={() => navigate(`/pei-modules/${pei_id}`)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Editar PEI
                  </Button>
                </div>
              </CardContent>
            </Card>

            {pei_id && <CommentsSection type="pei" id={pei_id} />}
          </TabsContent>

          {/* Aba Disciplinas */}
          <TabsContent value="disciplines" className="space-y-4">
            {disciplines.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Nenhuma disciplina cadastrada neste PEI.
                </CardContent>
              </Card>
            ) : (
              disciplines.map((disc: any) => (
                <Card key={disc.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{disc.discipline?.name || 'N/A'}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {disc.needs_adaptation ? 'Precisa de adaptação' : 'Sem necessidade de adaptação'}
                        </p>
                      </div>
                      <Badge variant={disc.needs_adaptation ? 'default' : 'outline'}>
                        {disc.needs_adaptation ? 'Adaptação' : 'Sem adaptação'}
                      </Badge>
                    </div>
                  </CardHeader>
                  {disc.justification && (
                    <CardContent>
                      <p className="text-sm">
                        <span className="font-medium">Justificativa:</span> {disc.justification}
                      </p>
                    </CardContent>
                  )}
                </Card>
              ))
            )}

            {pei_id && <CommentsSection type="pei" id={pei_id} />}
          </TabsContent>

          {/* Aba PEAs */}
          <TabsContent value="peas" className="space-y-4">
            {peas.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Nenhum PEA cadastrado para este PEI.
                </CardContent>
              </Card>
            ) : (
              peas.map((pea: any) => (
                <Card key={pea.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          {pea.pei_discipline?.discipline?.name || 'Disciplina não definida'}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          Docente: {pea.teacher?.name || 'Não atribuído'}
                        </p>
                      </div>
                      <Badge variant={pea.status === 'concluído' ? 'default' : 'secondary'}>
                        {pea.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/pea-consolidated/${pea.id}`)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Visualizar
                      </Button>
                      <Button size="sm" onClick={() => navigate(`/pea-modules/${pea.id}`)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}

            {pei_id && <CommentsSection type="pei" id={pei_id} />}
          </TabsContent>

          {/* Aba RAIs */}
          <TabsContent value="rais" className="space-y-4">
            {rais.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Nenhum RAI cadastrado para este PEI.
                </CardContent>
              </Card>
            ) : (
              rais.map((rai: any) => (
                <Card key={rai.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          {rai.pea?.pei_discipline?.discipline?.name || 'Disciplina não definida'}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          Docente: {rai.pea?.teacher?.name || 'Não atribuído'}
                        </p>
                      </div>
                      <Badge variant={rai.status === 'concluído' ? 'default' : 'secondary'}>
                        {rai.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/rai-consolidated/${rai.id}`)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Visualizar
                      </Button>
                      <Button size="sm" onClick={() => navigate(`/rai-modules/${rai.id}`)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}

            {pei_id && <CommentsSection type="pei" id={pei_id} />}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default PEICompleteView;
