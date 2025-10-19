import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface PAEEDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paeeId: string;
}

export const PAEEDetailsDialog: React.FC<PAEEDetailsDialogProps> = ({
  open,
  onOpenChange,
  paeeId
}) => {
  const [loading, setLoading] = useState(true);
  const [paeeData, setPaeeData] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [peis, setPeis] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (paeeId && open) {
      fetchData();
    }
  }, [paeeId, open]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Buscar dados do PAEE
      const { data: paee, error: paeeError } = await supabase
        .from('paees')
        .select(`
          *,
          student:users!paees_student_id_fkey(name, identifier, birth_date),
          course_semester:course_semesters(
            semester,
            course_year:course_years(
              year,
              course:courses(name)
            )
          )
        `)
        .eq('id', paeeId)
        .single();

      if (paeeError) throw paeeError;
      setPaeeData(paee);

      // Buscar módulos
      const { data: modulesData, error: modulesError } = await supabase
        .from('paee_modules')
        .select('*')
        .eq('paee_id', paeeId)
        .order('module_number');

      if (modulesError) throw modulesError;
      setModules(modulesData || []);

      // Buscar PEIs relacionados
      const { data: peisData, error: peisError } = await supabase
        .from('peis')
        .select(`
          *,
          discipline:disciplines(name, code),
          teacher:users!peis_teacher_id_fkey(name)
        `)
        .eq('paee_id', paeeId);

      if (peisError) throw peisError;
      setPeis(peisData || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ativo':
        return 'bg-green-100 text-green-800';
      case 'Em elaboração':
        return 'bg-blue-100 text-blue-800';
      case 'Em revisão':
        return 'bg-yellow-100 text-yellow-800';
      case 'Não autorizado':
        return 'bg-red-100 text-red-800';
      case 'Inativo':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const renderModuleContent = (moduleNumber: number, data: any) => {
    if (!data) return <p className="text-sm text-muted-foreground">Não preenchido</p>;

    switch (moduleNumber) {
      case 1:
        return (
          <div className="space-y-2 text-sm">
            <p><strong>Ano de ingresso:</strong> {data.ano_ingresso || '-'}</p>
            <p><strong>Situação acadêmica:</strong> {data.situacao_academica || '-'}</p>
            <p><strong>Motivos de encaminhamento:</strong> {data.motivo_encaminhamento?.join(', ') || '-'}</p>
            {data.motivo_outro && <p><strong>Outro motivo:</strong> {data.motivo_outro}</p>}
          </div>
        );

      case 2:
        return (
          <div className="space-y-2 text-sm">
            <p><strong>Autoriza avaliação:</strong> {data.autoriza_avaliacao === 'sim' ? 'Sim' : 'Não'}</p>
            {data.autoriza_avaliacao === 'sim' && (
              <>
                <p><strong>Nome do autorizador:</strong> {data.nome_autorizador || data.nome_responsavel || '-'}</p>
                <p><strong>CPF:</strong> {data.cpf_autorizador || data.cpf_responsavel || '-'}</p>
                <p><strong>Parentesco:</strong> {data.grau_parentesco || '-'}</p>
                <p><strong>Data da autorização:</strong> {data.data_autorizacao || '-'}</p>
              </>
            )}
            {data.autoriza_avaliacao === 'nao' && (
              <Alert className="mt-2">
                <AlertDescription>
                  Autorização negada. PAEE não pode prosseguir.
                </AlertDescription>
              </Alert>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-2 text-sm">
            <p><strong>Data de nascimento:</strong> {data.data_nascimento || '-'}</p>
            <p><strong>Sexo:</strong> {data.sexo || '-'}</p>
            <p><strong>CPF:</strong> {data.cpf || '-'}</p>
            <p><strong>Endereço:</strong> {data.logradouro || '-'}, {data.numero || '-'}</p>
            <p><strong>Bairro:</strong> {data.bairro || '-'}</p>
            <p><strong>Cidade/UF:</strong> {data.cidade || '-'}/{data.uf || '-'}</p>
            <p><strong>CEP:</strong> {data.cep || '-'}</p>
            <p><strong>Celular:</strong> {data.celular || '-'}</p>
          </div>
        );

      case 4:
        return (
          <div className="space-y-3 text-sm">
            {data.pai_nome && (
              <div>
                <p className="font-medium">Pai:</p>
                <p>Nome: {data.pai_nome}</p>
                <p>CPF: {data.pai_cpf || '-'}</p>
              </div>
            )}
            {data.mae_nome && (
              <div>
                <p className="font-medium">Mãe:</p>
                <p>Nome: {data.mae_nome}</p>
                <p>CPF: {data.mae_cpf || '-'}</p>
              </div>
            )}
            {data.outro_nome && (
              <div>
                <p className="font-medium">Outro responsável:</p>
                <p>Nome: {data.outro_nome}</p>
                <p>CPF: {data.outro_cpf || '-'}</p>
              </div>
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-2 text-sm">
            <p><strong>Frequentou creche:</strong> {data.frequentou_creche ? 'Sim' : 'Não'}</p>
            <p><strong>Frequentou pré-escola:</strong> {data.frequentou_pre_escola ? 'Sim' : 'Não'}</p>
            <p><strong>Já reprovou:</strong> {data.reprovou ? 'Sim' : 'Não'}</p>
            <p><strong>Recebeu AEE:</strong> {data.recebeu_aee ? 'Sim' : 'Não'}</p>
            <p><strong>Possui diagnóstico:</strong> {data.possui_diagnostico ? 'Sim' : 'Não'}</p>
          </div>
        );

      case 6:
        return (
          <div className="space-y-2 text-sm">
            <p><strong>Histórico escolar:</strong> {data.historico_escolar || 'Não informado'}</p>
          </div>
        );

      default:
        return <p className="text-sm">Conteúdo do módulo {moduleNumber}</p>;
    }
  };

  if (!paeeId) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalhes do PAEE</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : paeeData ? (
          <div className="space-y-6">
            {/* Cabeçalho */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{paeeData.student?.name}</h3>
                <Badge className={getStatusColor(paeeData.status)}>
                  {paeeData.status}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-muted-foreground">Matrícula:</span>
                  <p className="mt-1">{paeeData.student?.identifier}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Curso:</span>
                  <p className="mt-1">{paeeData.course_semester?.course_year?.course?.name || '-'}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Ano/Semestre:</span>
                  <p className="mt-1">
                    {paeeData.course_semester?.course_year?.year}º ano / {paeeData.course_semester?.semester}º semestre
                  </p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Última atualização:</span>
                  <p className="mt-1">{new Date(paeeData.updated_at).toLocaleDateString('pt-BR')}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Módulos */}
            <Accordion type="single" collapsible className="w-full">
              {[1, 2, 3, 4, 5, 6].map(num => {
                const module = modules.find(m => m.module_number === num);
                const moduleLabels = [
                  '', // índice 0 vazio
                  'Módulo 1 - Dados Acadêmicos',
                  'Módulo 2 - Autorização',
                  'Módulo 3 - Dados Pessoais e Endereço',
                  'Módulo 4 - Dados Familiares',
                  'Módulo 5 - Escolaridade Anterior',
                  'Módulo 6 - Histórico Institucional'
                ];

                return (
                  <AccordionItem key={num} value={`module-${num}`}>
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-2">
                        <span>{moduleLabels[num]}</span>
                        {module?.completed && (
                          <Badge variant="outline" className="text-xs">Completo</Badge>
                        )}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      {renderModuleContent(num, module?.module_data)}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>

            <Separator />

            {/* PEIs Relacionados */}
            <div className="space-y-4">
              <h4 className="font-semibold">PEIs Relacionados</h4>
              {peis.length > 0 ? (
                <div className="space-y-2">
                  {peis.map(pei => (
                    <div key={pei.id} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">{pei.discipline?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Docente: {pei.teacher?.name || 'Não atribuído'}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          onOpenChange(false);
                          navigate(`/peis/${pei.id}`);
                        }}
                      >
                        Ver Módulos
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <Alert>
                  <AlertDescription>
                    Nenhum PEI foi criado ainda. Finalize todos os módulos do PAEE para gerar os PEIs automaticamente.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>
        ) : (
          <p className="text-center text-muted-foreground">PAEE não encontrado</p>
        )}
      </DialogContent>
    </Dialog>
  );
};
