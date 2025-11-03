import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Trash2, Loader2 } from 'lucide-react';
import { useComments } from '@/hooks/useComments';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface CommentsSectionProps {
  type: 'paee' | 'pei' | 'pea' | 'rai';
  id: string;
}

export function CommentsSection({ type, id }: CommentsSectionProps) {
  const { comments, loading, addComment, deleteComment } = useComments(type, id);
  const [newComment, setNewComment] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    const fetchCurrentUser = async () => {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .maybeSingle();
      
      if (userRecord) {
        setCurrentUserId(userRecord.id);
      }
    };
    
    fetchCurrentUser();
  }, []);

  const handleSubmit = async () => {
    if (!newComment.trim()) {
      toast({
        variant: "destructive",
        title: "Comentário vazio",
        description: "Por favor, escreva algo antes de enviar."
      });
      return;
    }

    setSubmitting(true);
    const success = await addComment(newComment);
    if (success) {
      setNewComment('');
    }
    setSubmitting(false);
  };

  const formatDate = (date: string) => {
    try {
      return format(new Date(date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
    } catch {
      return date;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Comentários entre Docentes
        </CardTitle>
        <CardDescription>
          Compartilhe observações e sugestões com outros docentes sobre este {
            type === 'pea' ? 'PEA' : 
            type === 'rai' ? 'RAI' : 
            type === 'pei' ? 'PEI' : 'PAEE'
          }
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Campo para novo comentário */}
        <div className="space-y-2">
          <Textarea
            placeholder="Escreva seu comentário..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            disabled={submitting}
          />
          <Button 
            onClick={handleSubmit}
            disabled={!newComment.trim() || submitting}
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <MessageSquare className="h-4 w-4 mr-2" />
            )}
            Adicionar Comentário
          </Button>
        </div>

        {/* Lista de comentários */}
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Nenhum comentário ainda</p>
            <p className="text-sm">Seja o primeiro a comentar!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {comments.map(comment => (
              <div key={comment.id} className="border rounded-lg p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{comment.user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Mat: {comment.user.identifier} • {formatDate(comment.created_at)}
                    </p>
                  </div>
                  {currentUserId === comment.user_id && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => deleteComment(comment.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <p className="text-sm whitespace-pre-wrap">{comment.comment}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
