import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Clock, User, FileEdit } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ModuleEditHistoryProps {
  moduleId: string;
  moduleType: 'paee' | 'pei' | 'pea' | 'rai';
}

interface EditHistoryRecord {
  id: string;
  editor_id: string;
  edited_at: string;
  fields_edited: any;
  editor?: {
    name: string;
    email: string;
  };
}

export const ModuleEditHistory = ({ moduleId, moduleType }: ModuleEditHistoryProps) => {
  const [history, setHistory] = useState<EditHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data, error } = await supabase
          .from('module_edit_history')
          .select(`
            id,
            editor_id,
            edited_at,
            fields_edited,
            editor:users!module_edit_history_editor_id_fkey(name, email)
          `)
          .eq('module_id', moduleId)
          .eq('module_type', moduleType)
          .order('edited_at', { ascending: false });

        if (error) throw error;

        setHistory(data || []);
      } catch (error) {
        console.error('Erro ao carregar histórico de edições:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [moduleId, moduleType]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileEdit className="h-5 w-5" />
            Histórico de Edições
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Carregando histórico...</p>
        </CardContent>
      </Card>
    );
  }

  if (history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileEdit className="h-5 w-5" />
            Histórico de Edições
          </CardTitle>
          <CardDescription>
            Nenhuma edição registrada para este módulo
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileEdit className="h-5 w-5" />
          Histórico de Edições
        </CardTitle>
        <CardDescription>
          {history.length} {history.length === 1 ? 'edição registrada' : 'edições registradas'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {history.map((record, index) => (
            <div key={record.id}>
              {index > 0 && <Separator className="my-4" />}
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{record.editor?.name || 'Usuário desconhecido'}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{record.editor?.email}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {format(new Date(record.edited_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </div>
                </div>

                {record.fields_edited && (
                  <div className="mt-3 space-y-2">
                    {record.fields_edited.is_conclusion && (
                      <Badge variant="default" className="bg-green-500">
                        Conclusão do Módulo
                      </Badge>
                    )}
                    {record.fields_edited.module_number && (
                      <Badge variant="outline">
                        Módulo {record.fields_edited.module_number}
                      </Badge>
                    )}
                    {record.fields_edited.fields_count && (
                      <Badge variant="secondary">
                        {record.fields_edited.fields_count} {record.fields_edited.fields_count === 1 ? 'campo editado' : 'campos editados'}
                      </Badge>
                    )}
                    {Array.isArray(record.fields_edited) && record.fields_edited.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Campos modificados:</p>
                        <div className="flex flex-wrap gap-1">
                          {record.fields_edited.map((field: string) => (
                            <Badge key={field} variant="outline" className="text-xs">
                              {field}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
