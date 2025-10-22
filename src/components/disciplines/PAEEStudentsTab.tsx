import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudentsWithPAEE } from '@/hooks/useStudentsWithPAEE';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface PAEEStudentsTabProps {
  disciplineId: string;
}

export const PAEEStudentsTab: React.FC<PAEEStudentsTabProps> = ({ disciplineId }) => {
  const { students, loading } = useStudentsWithPAEE(disciplineId);
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const handleCreatePEI = async (paeeId: string, studentId: string) => {
    try {
      // Obter ID do usuário atual
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      if (!userRecord) {
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Usuário não encontrado"
        });
        return;
      }

      // Este componente precisa ser atualizado para a nova estrutura
      // Por enquanto, desabilitado
      toast({
        variant: "destructive",
        title: "Funcionalidade desabilitada",
        description: "Use a nova estrutura de PEIs"
      });
      return;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar PEI",
        description: error.message
      });
    }
  };
  
  const handleMarkAsNotNeeded = async (paeeId: string) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      if (!userRecord) return;

      // Este componente precisa ser atualizado para a nova estrutura
      toast({
        variant: "destructive",
        title: "Funcionalidade desabilitada",
        description: "Use a nova estrutura de PEIs"
      });
      return;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao registrar decisão",
        description: error.message
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Nenhum estudante com PAEE nesta disciplina
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Estudantes com PAEE nesta disciplina</h3>
      
      {students.map(student => {
        const hasPEI = student.peis?.some((pei: any) => pei.discipline_id === disciplineId);
        const pei = student.peis?.find((p: any) => p.discipline_id === disciplineId);
        
        return (
          <Card key={student.id}>
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">{student.student?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Matrícula: {student.student?.identifier}
                  </p>
                </div>
                
                <div>
                  {hasPEI ? (
                    <Badge variant={pei?.needs_pei ? "default" : "secondary"}>
                      {pei?.needs_pei ? 'PEI Criado' : 'Não necessário'}
                    </Badge>
                  ) : (
                    <div className="flex gap-2">
                      <Button 
                        size="sm"
                        onClick={() => handleCreatePEI(student.id, student.student.id)}
                      >
                        Criar PEI
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleMarkAsNotNeeded(student.id)}
                      >
                        Não precisa
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
