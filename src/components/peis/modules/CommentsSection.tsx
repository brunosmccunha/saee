import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Trash2, Loader2 } from 'lucide-react';
import { useComments } from '@/hooks/useComments';
import { formatDateTimeBR } from '@/lib/dateUtils';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface CommentsSectionProps {
  type: 'paee' | 'pei' | 'pea' | 'rai';
  id: string;
}

export function CommentsSection({ type, id }: CommentsSectionProps) {
  const { comments, loading, addComment, deleteComment } = useComments(type, id);
  const [newComment, setNewComment] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<{id: string, userName: string} | null>(null);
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
    return formatDateTimeBR(date);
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
                      onClick={() => {
                        setCommentToDelete({
                          id: comment.id,
                          userName: comment.user.name
                        });
                      }}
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

      <AlertDialog 
        open={!!commentToDelete} 
        onOpenChange={(open) => !open && setCommentToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o comentário de <strong>{commentToDelete?.userName}</strong>? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (commentToDelete) {
                  deleteComment(commentToDelete.id);
                  setCommentToDelete(null);
                }
              }}
              className="bg-destructive hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
