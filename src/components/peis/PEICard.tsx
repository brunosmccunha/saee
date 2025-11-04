import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ChevronDown, ChevronRight, FileText, BookOpen, Plus, Eye, Pencil, Trash2, ClipboardCheck } from 'lucide-react';
import { usePEIDisciplines } from '@/hooks/usePEIDisciplines';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useRAIs } from '@/hooks/useRAIs';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useIsMobile } from '@/hooks/use-mobile';

interface PEICardProps {
  pei: any;
  onViewModules?: (peiId: string) => void;
  onEdit?: (peiId: string) => void;
  onDelete?: (peiId: string) => void;
}

export function PEICard({ pei, onViewModules, onEdit, onDelete }: PEICardProps) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const { disciplines, loading } = usePEIDisciplines(isOpen ? pei.id : undefined);
  const navigate = useNavigate();
  const { rais } = useRAIs();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ativo":
      case "Finalizado":
      case "Concluído":
      case "concluído":
        return "bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700";
      case "Em elaboração":
        return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
      case "Em revisão":
        return "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 hover:text-blue-700";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
    }
  };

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
                {pei.status}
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
            <Button
              variant="outline"
              size="xs"
              onClick={() => onEdit?.(pei.id)}
              className="flex-1 sm:flex-initial sm:min-w-[80px]"
            >
              <Pencil className="h-3.5 w-3.5 mr-1.5" />
              Editar
            </Button>
            <Button
              variant="outline"
              size="xs"
              onClick={() => onDelete?.(pei.id)}
              className="text-destructive hover:text-destructive sm:min-w-[40px]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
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
            {loading ? (
              <div className="text-sm text-muted-foreground text-center py-4">
                Carregando disciplinas...
              </div>
            ) : disciplines.length > 0 ? (
              <div className="space-y-2">
                {disciplines.map((discipline) => (
                  <div
                    key={discipline.id}
                    className="border rounded-lg p-3 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-sm truncate">
                            {discipline.discipline.name}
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
                            <span className="text-xs text-muted-foreground">
                              Prof: {discipline.pea.teacher.name}
                            </span>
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
                              } else if (!rai) {
                                return (
                                  <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 text-xs">
                                    RAI Pendente
                                  </Badge>
                                );
                              }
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
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="xs"
                                    disabled={!discipline.discipline.teachers?.some(t => t.active)}
                                    onClick={() => navigate(`/pea-modules/${discipline.pea.id}`)}
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </Button>
                                </TooltipTrigger>
                                {!discipline.discipline.teachers?.some(t => t.active) && (
                                  <TooltipContent>
                                    <p className="text-xs">
                                      Disciplina sem docente ativo.<br />
                                      Adicione um docente para editar.
                                    </p>
                                  </TooltipContent>
                                )}
                              </Tooltip>
                            </TooltipProvider>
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
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="outline"
                                        size="xs"
                                        disabled={!discipline.discipline.teachers?.some(t => t.active)}
                                        onClick={() => {
                                          const rai = rais.find(r => r.pea_id === discipline.pea.id);
                                          if (rai) navigate(`/rai-modules/${rai.id}`);
                                        }}
                                      >
                                        <Pencil className="h-3 w-3" />
                                      </Button>
                                    </TooltipTrigger>
                                    {!discipline.discipline.teachers?.some(t => t.active) && (
                                      <TooltipContent>
                                        <p className="text-xs">
                                          Disciplina sem docente ativo.<br />
                                          Adicione um docente para editar.
                                        </p>
                                      </TooltipContent>
                                    )}
                                  </Tooltip>
                                </TooltipProvider>
                              </>
                            )}
                          </>
                        ) : (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="xs"
                                  disabled={!discipline.discipline.teachers?.some(t => t.active)}
                                >
                                  <Plus className="h-3 w-3 sm:mr-1" />
                                  {!isMobile && "Criar PEA"}
                                </Button>
                              </TooltipTrigger>
                              {!discipline.discipline.teachers?.some(t => t.active) && (
                                <TooltipContent>
                                  <p className="text-xs">
                                    Disciplina sem docente ativo.<br />
                                    Adicione um docente antes de criar o PEA.
                                  </p>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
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