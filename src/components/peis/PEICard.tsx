import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronRight, FileText, BookOpen, Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import type { RAI } from '@/hooks/useRAIsByPEAs';
import { RoleBasedAccess } from '@/components/auth/RoleBasedAccess';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useIsMobile } from '@/hooks/use-mobile';
import { getStatusLabel, getStatusColor } from '@/lib/statusUtils';
import { toast } from 'sonner';

interface PEICardProps {
  pei: any;
  rais?: RAI[];
  onViewModules?: (peiId: string) => void;
  onEdit?: (peiId: string) => void;
  onDelete?: (peiId: string) => void;
  editablePEAs?: string[];
  editableRAIs?: string[];
}

export function PEICard({ pei, rais = [], onViewModules, onEdit, onDelete, editablePEAs = [], editableRAIs = [] }: PEICardProps) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const [creatingPEA, setCreatingPEA] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleCreatePEA = async (disciplineId: string, peiDisciplineId: string) => {
    setCreatingPEA(peiDisciplineId);
    try {
      // Buscar o primeiro docente ativo da disciplina
      const { data: teacherData, error: teacherError } = await supabase
        .from('user_disciplines')
        .select('user_id')
        .eq('discipline_id', disciplineId)
        .eq('active', true)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (teacherError) throw teacherError;

      if (!teacherData) {
        toast.error('Nenhum docente ativo encontrado para esta disciplina');
        return;
      }

      // Criar o PEA
      const { error: insertError } = await supabase
        .from('peas')
        .insert({
          pei_discipline_id: peiDisciplineId,
          teacher_id: teacherData.user_id,
          status: 'Em elaboração'
        });

      if (insertError) throw insertError;

      toast.success('PEA criado com sucesso!');
      
      // Recarregar página para atualizar dados
      window.location.reload();
    } catch (error: any) {
      console.error('Erro ao criar PEA:', error);
      toast.error('Erro ao criar PEA: ' + error.message);
    } finally {
      setCreatingPEA(null);
    }
  };

  // Ordenar disciplinas: primeiro por status do PEA, depois alfabeticamente
  const disciplines = useMemo(() => {
    const discs = pei.disciplines || [];
    
    return [...discs].sort((a, b) => {
      // Prioridade 1: Ordenar por status do PEA
      const statusOrder: Record<string, number> = {
        'Concluído': 0,
        'Finalizado': 0,
        'Em revisão': 1,
        'Em elaboração': 2,
      };
      
      const statusA = a.pea?.status || 'Sem PEA';
      const statusB = b.pea?.status || 'Sem PEA';
      
      const orderA = statusOrder[statusA] ?? 999;
      const orderB = statusOrder[statusB] ?? 999;
      
      // Se status diferente, ordenar por status
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      
      // Prioridade 2: Se status igual, ordenar ALFABETICAMENTE
      const nameA = a.discipline?.name?.toLowerCase() || '';
      const nameB = b.discipline?.name?.toLowerCase() || '';
      return nameA.localeCompare(nameB, 'pt-BR');
    });
  }, [pei.disciplines]);


  const courseName = pei.course?.name || 'Curso não definido';
  const turno = pei.turno || '-';
  const enrollment = pei.paee?.student?.identifier || 'Não cadastrada';
  const semester = pei.school_semester || '-';

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              <span className="line-clamp-1">{courseName}</span>
            </CardTitle>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="outline" className="text-xs">
                Mat. {enrollment}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {turno}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {semester}
              </Badge>
              <Badge className={getStatusColor(pei.status)}>
                {getStatusLabel(pei.status)}
              </Badge>
              {rais.length > 0 && rais.some(r => r.status !== 'Finalizado') && (
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 text-xs">
                  {rais.filter(r => r.status !== 'Finalizado').length} RAI(s) pendente(s)
                </Badge>
              )}
            </div>
          </div>
          <div className="flex gap-2 flex-wrap sm:flex-nowrap">
            <Button
              variant="outline"
              size="xs"
              onClick={() => onViewModules?.(pei.id)}
              className="flex-1 sm:flex-initial sm:min-w-[100px]"
            >
              <Eye className="h-3.5 w-3.5 mr-1.5" />
              Visualizar
            </Button>
            <RoleBasedAccess 
              requiredPermissions={['edit_pei', 'add_pei']} 
              requireAll={true}
              fallback={null}
            >
              <Button
                variant="outline"
                size="xs"
                onClick={() => onEdit?.(pei.id)}
                className="flex-1 sm:flex-initial sm:min-w-[80px]"
              >
                <Pencil className="h-3.5 w-3.5 mr-1.5" />
                Editar
              </Button>
            </RoleBasedAccess>
            <RoleBasedAccess 
              requiredPermissions={['edit_pei', 'add_pei']} 
              requireAll={true}
              fallback={null}
            >
              <Button
                variant="outline"
                size="xs"
                onClick={() => onDelete?.(pei.id)}
                className="text-destructive hover:text-destructive sm:min-w-[40px]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </RoleBasedAccess>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="-mt-2">
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-start p-2 h-auto">
              {isOpen ? (
                <ChevronDown className="h-4 w-4 mr-2" />
              ) : (
                <ChevronRight className="h-4 w-4 mr-2" />
              )}
              <BookOpen className="h-4 w-4 mr-2" />
              <span className="text-sm font-medium">
                Disciplinas {disciplines.length > 0 && `(${disciplines.length})`}
              </span>
            </Button>
          </CollapsibleTrigger>
          
          <CollapsibleContent className="mt-3">
            {disciplines.length > 0 ? (
              <div className="space-y-2">
                {disciplines.map((discipline) => {
                  if (!discipline.discipline) return null;
                  
                  return (
                  <div
                    key={discipline.id}
                    className="border rounded-lg p-3 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-sm truncate">
                            {discipline.discipline?.name || 'Disciplina sem nome'}
                          </p>
                          {discipline.needs_adaptation && (
                            <Badge className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 hover:text-blue-700 text-xs">
                              Adaptação
                            </Badge>
                          )}
                        </div>
                        
                        {discipline.pea ? (
                          <div className="mt-2 flex items-center gap-2 flex-wrap">
                            <Badge className={getStatusColor(discipline.pea.status)}>
                              PEA: {discipline.pea.status}
                            </Badge>
                            {discipline.pea.teacher && (
                              <span className="text-xs text-muted-foreground">
                                Prof: {discipline.pea.teacher.name}
                              </span>
                            )}
                            {(discipline.pea.status === 'Concluído' || discipline.pea.status === 'Finalizado') && (() => {
                              const rai = rais.find(r => r.pea_id === discipline.pea.id);
                              if (rai && rai.status !== 'Finalizado') {
                                const prazoVencido = rai.prazo_conclusao && new Date(rai.prazo_conclusao) < new Date();
                                return (
                                  <Badge variant={prazoVencido ? "destructive" : "outline"} className={prazoVencido ? "text-xs" : "bg-yellow-50 text-yellow-700 border-yellow-200 text-xs"}>
                                    {prazoVencido ? "RAI Atrasado" : "RAI Pendente"}
                                  </Badge>
                                );
                              } else if (rai && rai.status === 'Finalizado') {
                                return (
                                   <Badge className="bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700 text-xs">
                                     RAI Concluído
                                   </Badge>
                                );
                              }
                              // RAI será criado automaticamente pelo trigger
                              return null;
                            })()}
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground mt-1">
                            Nenhum PEA criado
                          </p>
                        )}
                      </div>
                      
                      <div className="flex gap-1 flex-wrap">
                        {discipline.pea ? (
                          <>
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => navigate(`/pea-consolidated/${discipline.pea.id}`)}
                            >
                              <Eye className="h-3 w-3 sm:mr-1" />
                              {!isMobile && "Ver PEA"}
                            </Button>
                            {editablePEAs.includes(discipline.pea.id) && (
                              <Button
                                variant="outline"
                                size="xs"
                                onClick={() => navigate(`/pea-modules/${discipline.pea.id}`)}
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                            )}
                            {rais.find(r => r.pea_id === discipline.pea.id) && (
                              <>
                                <Button
                                  variant="outline"
                                  size="xs"
                                  onClick={() => {
                                    const rai = rais.find(r => r.pea_id === discipline.pea.id);
                                    if (rai) navigate(`/rai-consolidated/${rai.id}`);
                                  }}
                                >
                                  <Eye className="h-3 w-3 sm:mr-1" />
                                  {!isMobile && "Ver RAI"}
                                </Button>
                                {editableRAIs.includes(rais.find(r => r.pea_id === discipline.pea.id)!.id) && (
                                  <Button
                                    variant="outline"
                                    size="xs"
                                    onClick={() => {
                                      const rai = rais.find(r => r.pea_id === discipline.pea.id);
                                      if (rai) navigate(`/rai-modules/${rai.id}`);
                                    }}
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </Button>
                                )}
                              </>
                            )}
                          </>
                        ) : (
                          <RoleBasedAccess
                            requiredPermissions={['edit_pea', 'add_pea']}
                            requireAll={false}
                            fallback={
                              <Button
                                variant="outline"
                                size="xs"
                                disabled
                              >
                                <Plus className="h-3 w-3 sm:mr-1" />
                                {!isMobile && "Criar PEA"}
                              </Button>
                            }
                          >
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => handleCreatePEA(discipline.discipline.id, discipline.id)}
                              disabled={creatingPEA === discipline.id}
                            >
                              <Plus className="h-3 w-3 sm:mr-1" />
                              {creatingPEA === discipline.id ? "Criando..." : (!isMobile && "Criar PEA")}
                            </Button>
                          </RoleBasedAccess>
                        )}
                      </div>
                    </div>
                  </div>
                  );
                }).filter(Boolean)}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground text-center py-4">
                Nenhuma disciplina associada a este PEI
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}