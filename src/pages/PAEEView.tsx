import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { useLazyPAEEData } from '@/hooks/useLazyPAEEData';
import { useLazyTabData } from '@/hooks/useLazyTabData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Eye, Pencil, Loader2, FileText, GraduationCap, BookOpen, ClipboardCheck } from 'lucide-react';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import { Skeleton } from '@/components/ui/skeleton';
import { RefusalDeclaration } from '@/components/peis/RefusalDeclaration';
import { Alert, AlertDescription } from '@/components/ui/alert';

const PAEEView: React.FC = () => {
  const { paee_id } = useParams();
  const navigate = useNavigate();
  const { paee, loading, counts } = useLazyPAEEData(paee_id);
  const { peis, peas, rais, loadingTab, loadPEIs, loadPEAs, loadRAIs } = useLazyTabData();
  const [activeTab, setActiveTab] = useState('paee');

  // Carregar dados quando trocar de aba (lazy loading)
  useEffect(() => {
    if (!paee_id) return;
    
    if (activeTab === 'peis' && !peis) {
      loadPEIs(paee_id);
    } else if (activeTab === 'peas' && !peas) {
      loadPEAs(paee_id);
    } else if (activeTab === 'rais' && !rais) {
      loadRAIs(paee_id);
    }
  }, [activeTab, paee_id]);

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

  if (!paee) {
    return (
      <MainLayout>
        <div className="py-6">
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Documento não encontrado</h3>
              <p className="text-muted-foreground mb-4">
                Este PAEE não existe ou foi removido do sistema.
              </p>
              <Button onClick={() => navigate(-1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Button>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  const student = paee.student;

  return (
    <MainLayout>
      <div className="space-y-6 py-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Visualização Completa do PAEE</h1>
            <p className="text-muted-foreground">
              {student?.name || 'N/A'} • Mat: {student?.identifier || 'N/A'}
            </p>
          </div>
          <Badge variant={paee.authorization_status === 'authorized' ? 'default' : 'secondary'}>
            {paee.authorization_status === 'authorized' ? 'Autorizado' : 
             paee.authorization_status === 'denied' ? 'Negado' : 'Pendente'}
          </Badge>
        </div>

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => navigate(`/paee-consolidated/${paee_id}`)}
            className="flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            Ver Dados Consolidados
          </Button>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="paee" className="gap-2">
              <FileText className="h-4 w-4" />
              Dados do PAEE
            </TabsTrigger>
            <TabsTrigger value="peis" className="gap-2">
              <GraduationCap className="h-4 w-4" />
              PEIs ({peis?.length ?? counts.peis})
              {loadingTab === 'peis' && <Loader2 className="h-3 w-3 animate-spin ml-1" />}
            </TabsTrigger>
            <TabsTrigger value="peas" className="gap-2">
              <BookOpen className="h-4 w-4" />
              PEAs ({peas?.length ?? counts.peas})
              {loadingTab === 'peas' && <Loader2 className="h-3 w-3 animate-spin ml-1" />}
            </TabsTrigger>
            <TabsTrigger value="rais" className="gap-2">
              <ClipboardCheck className="h-4 w-4" />
              RAIs ({rais?.length ?? counts.rais})
              {loadingTab === 'rais' && <Loader2 className="h-3 w-3 animate-spin ml-1" />}
            </TabsTrigger>
          </TabsList>

          {/* Aba Dados do PAEE */}
          <TabsContent value="paee" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Informações do Estudante PAEE</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Nome</p>
                    <p className="text-sm text-muted-foreground">{student?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Matrícula</p>
                    <p className="text-sm text-muted-foreground">{student?.identifier || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{student?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Status</p>
                      <Badge 
                        className={paee.status === 'concluído' 
                          ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700' 
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700'}
                      >
                        {paee.status}
                      </Badge>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <p className="text-sm font-medium mb-2">Módulos PAEE</p>
                  <div className="grid grid-cols-2 gap-2">
                    {paee.modules && paee.modules.length > 0 ? (
                      paee.modules.map((mod: any) => (
                        <div key={mod.id} className="flex items-center gap-2 p-2 border rounded">
                          <div className={`w-2 h-2 rounded-full ${mod.completed ? 'bg-green-500' : 'bg-gray-300'}`} />
                          <span className="text-sm">Módulo {mod.module_number}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground col-span-2">Nenhum módulo cadastrado</p>
                    )}
                  </div>
                </div>
                
                {/* Declaração de Recusa */}
                {paee.authorization_status === 'denied' && paee.refusal_declaration_data && (
                  <div className="border-t pt-4">
                    <Alert className="border-red-200 bg-red-50">
                      <AlertDescription className="space-y-3">
                        <div>
                          <h3 className="font-semibold text-red-900 mb-2">
                            Autorização Recusada
                          </h3>
                          <p className="text-sm text-red-700 mb-3">
                            O responsável/estudante recusou a criação do PEI.
                          </p>
                        </div>
                        <RefusalDeclaration
                          paeeId={paee_id!}
                          studentName={student?.name || 'N/A'}
                          refusalData={paee.refusal_declaration_data}
                        />
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </CardContent>
            </Card>

            {paee_id && <CommentsSection type="paee" id={paee_id} />}
          </TabsContent>

          {/* Aba PEIs */}
          <TabsContent value="peis" className="space-y-4">
            {loadingTab === 'peis' ? (
              <Card>
                <CardContent className="py-8 flex justify-center">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </CardContent>
              </Card>
            ) : !peis || peis.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Nenhum PEI cadastrado para este PAEE.
                </CardContent>
              </Card>
            ) : (
              peis.map((pei: any) => (
                <Card key={pei.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{pei.course?.name || 'Curso não definido'}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {pei.turno} • {pei.school_semester}
                        </p>
                      </div>
                      <Badge 
                        className={pei.status === 'concluído' 
                          ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700' 
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700'}
                      >
                        {pei.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm">
                      <span className="font-medium">Coordenador:</span> {pei.coordinator?.name || 'Não atribuído'}
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/pei-consolidated/${pei.id}`)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Ver PEI Consolidado
                      </Button>
                      <Button size="sm" onClick={() => navigate(`/pei-modules/${pei.id}`)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}

            {paee_id && <CommentsSection type="paee" id={paee_id} />}
          </TabsContent>

          {/* Aba PEAs */}
          <TabsContent value="peas" className="space-y-4">
            {loadingTab === 'peas' ? (
              <Card>
                <CardContent className="py-8 flex justify-center">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </CardContent>
              </Card>
            ) : !peas || peas.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Nenhum PEA cadastrado.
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
                          Curso: {pea.pei_discipline?.pei?.course?.name || 'N/A'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Docente: {pea.teacher?.name || 'Não atribuído'}
                        </p>
                      </div>
                      <Badge 
                        className={pea.status?.toLowerCase() === 'concluído' 
                          ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700' 
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700'}
                      >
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

            {paee_id && <CommentsSection type="paee" id={paee_id} />}
          </TabsContent>

          {/* Aba RAIs */}
          <TabsContent value="rais" className="space-y-4">
            {loadingTab === 'rais' ? (
              <Card>
                <CardContent className="py-8 flex justify-center">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </CardContent>
              </Card>
            ) : !rais || rais.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Nenhum RAI cadastrado.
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
                          Curso: {rai.pea?.pei_discipline?.pei?.course?.name || 'N/A'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Docente: {rai.pea?.teacher?.name || 'Não atribuído'}
                        </p>
                      </div>
                      <Badge 
                        className={rai.status === 'concluído' 
                          ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700' 
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700'}
                      >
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

            {paee_id && <CommentsSection type="paee" id={paee_id} />}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default PAEEView;
