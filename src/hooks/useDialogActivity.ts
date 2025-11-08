import { useEffect } from 'react';

/**
 * Hook para registrar atividade quando um diálogo é aberto.
 * 
 * Use este hook em componentes que abrem diálogos para garantir que
 * o timer de idle timeout seja resetado quando o usuário interagir
 * com diálogos.
 * 
 * @param open - Estado de abertura do diálogo
 * 
 * @example
 * ```tsx
 * const MyDialog = () => {
 *   const [open, setOpen] = useState(false);
 *   useDialogActivity(open); // ✅ Registra atividade quando abre
 *   
 *   return <Dialog open={open} onOpenChange={setOpen}>...</Dialog>
 * };
 * ```
 */
export const useDialogActivity = (open: boolean) => {
  useEffect(() => {
    if (open) {
      const timestamp = new Date().toLocaleTimeString('pt-BR');
      console.log(`📋 [DialogActivity] Diálogo aberto às ${timestamp}, resetando timer`);
      window.dispatchEvent(new Event('app-dialog-opened'));
    }
  }, [open]);
};
