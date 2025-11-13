// Sistema de trava de sessão para prevenir trocas acidentais de usuário
export class SessionLock {
  private static readonly LOCK_KEY = 'saee-session-lock';
  
  // Registrar sessão atual (apenas email)
  static lock(email: string) {
    const lockData = {
      email,
      timestamp: Date.now()
    };
    localStorage.setItem(this.LOCK_KEY, JSON.stringify(lockData));
    console.log('🔒 [SessionLock.lock] Sessão travada para:', email, 'at', new Date().toISOString());
  }
  
  // Verificar se sessão é válida (apenas email)
  static isValid(email: string): boolean {
    const lockData = this.getLock();
    if (!lockData) {
      console.log('🔍 [SessionLock.isValid] Sem trava registrada - permitindo acesso');
      return true; // Sem trava = permitir
    }
    
    const isValid = lockData.email === email;
    console.log('🔍 [SessionLock.isValid] Validação de sessão:', { 
      expected: lockData.email, 
      received: email, 
      valid: isValid,
      timestamp: new Date().toISOString()
    });
    
    return isValid;
  }
  
  // Obter trava atual
  static getLock() {
    const data = localStorage.getItem(this.LOCK_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }
  
  // Liberar trava
  static unlock() {
    localStorage.removeItem(this.LOCK_KEY);
    console.log('🔓 [SessionLock.unlock] Sessão destravada at', new Date().toISOString());
  }
}
