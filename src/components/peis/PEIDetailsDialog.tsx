
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PEI {
  id: string;
  studentName: string;
  matriculation: string;
  course: string;
  status: string;
  updatedAt: string;
  description?: string;
  objectives?: string;
  adaptations?: string;
  evaluationMethods?: string;
}

interface PEIDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pei: PEI | null;
}

export const PEIDetailsDialog: React.FC<PEIDetailsDialogProps> = ({
  open,
  onOpenChange,
  pei
}) => {
  const navigate = useNavigate();
  
  if (!pei) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ativo':
        return 'bg-green-100 text-green-800';
      case 'Em revisão':
        return 'bg-yellow-100 text-yellow-800';
      case 'Inativo':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Detalhes do PEI</DialogTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigate(`/pei-view/${pei.id}`);
                onOpenChange(false);
              }}
              className="gap-2"
            >
              <Eye className="h-4 w-4" />
              Ver Completo
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Informações básicas */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{pei.studentName}</h3>
              <Badge className={getStatusColor(pei.status)}>
                {pei.status}
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-muted-foreground">Matrícula:</span>
                <p className="mt-1">{pei.matriculation}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Curso:</span>
                <p className="mt-1">{pei.course}</p>
              </div>
              <div className="md:col-span-2">
                <span className="font-medium text-muted-foreground">Última atualização:</span>
                <p className="mt-1">{pei.updatedAt}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Descrição do caso */}
          {pei.description && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm text-muted-foreground">Descrição do Caso</h4>
              <p className="text-sm leading-relaxed">{pei.description}</p>
            </div>
          )}

          {/* Objetivos educacionais */}
          {pei.objectives && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm text-muted-foreground">Objetivos Educacionais</h4>
              <p className="text-sm leading-relaxed">{pei.objectives}</p>
            </div>
          )}

          {/* Adaptações necessárias */}
          {pei.adaptations && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm text-muted-foreground">Adaptações Necessárias</h4>
              <p className="text-sm leading-relaxed">{pei.adaptations}</p>
            </div>
          )}

          {/* Métodos de avaliação */}
          {pei.evaluationMethods && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm text-muted-foreground">Métodos de Avaliação</h4>
              <p className="text-sm leading-relaxed">{pei.evaluationMethods}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
