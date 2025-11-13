import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RecoverUserPayload {
  user_ids?: string[];  // Array de IDs específicos
  all?: boolean;        // Recuperar todos os dessincronizados
}

interface RecoveredUser {
  user_id: string;
  email: string;
  name: string;
  temp_password: string;
  success: boolean;
  error?: string;
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('[RECOVER] Iniciando recuperação de usuários deletados');

    // Autenticação
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Token de autenticação não fornecido');
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Verificar se usuário é admin
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Não autenticado');
    }

    const { data: isAdmin, error: adminError } = await supabaseAdmin.rpc('is_system_admin', {
      user_email: user.email
    });

    if (adminError || !isAdmin) {
      throw new Error('Apenas administradores podem recuperar usuários');
    }

    // Parse body
    const { user_ids, all }: RecoverUserPayload = await req.json();

    console.log('[RECOVER] Payload:', { user_ids, all });

    // Buscar usuários dessincronizados
    let targetUsers: any[] = [];

    if (all) {
      console.log('[RECOVER] Buscando TODOS os usuários dessincronizados');
      const { data, error } = await supabaseAdmin.rpc('get_desynchronized_users');
      
      if (error) throw error;
      targetUsers = data || [];
      console.log(`[RECOVER] ${targetUsers.length} usuários dessincronizados encontrados`);
    } else if (user_ids && user_ids.length > 0) {
      console.log(`[RECOVER] Buscando ${user_ids.length} usuários específicos`);
      const { data, error } = await supabaseAdmin
        .from('users')
        .select('id, name, email, type, identifier')
        .in('id', user_ids);
      
      if (error) throw error;
      targetUsers = (data || []).map(u => ({ user_id: u.id, ...u }));
    } else {
      throw new Error('Nenhum usuário especificado para recuperação');
    }

    if (targetUsers.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          recovered: [],
          message: 'Nenhum usuário dessincronizado encontrado'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Recuperar cada usuário
    const results: RecoveredUser[] = [];

    for (const targetUser of targetUsers) {
      try {
        // Gerar senha temporária forte
        const tempPassword = generateStrongPassword();

        console.log(`[RECOVER] Recuperando ${targetUser.email}...`);

        // Chamar função SQL para inserir em auth.users
        const { data: recoverResult, error: recoverError } = await supabaseAdmin.rpc(
          'recover_deleted_auth_user',
          {
            p_user_id: targetUser.user_id,
            p_email: targetUser.email,
            p_temp_password: tempPassword
          }
        );

        if (recoverError) {
          console.error(`[RECOVER] Erro ao recuperar ${targetUser.email}:`, recoverError);
          results.push({
            user_id: targetUser.user_id,
            email: targetUser.email,
            name: targetUser.name,
            temp_password: '',
            success: false,
            error: recoverError.message
          });
          continue;
        }

        if (!recoverResult.success) {
          console.error(`[RECOVER] Falha ao recuperar ${targetUser.email}:`, recoverResult.error);
          results.push({
            user_id: targetUser.user_id,
            email: targetUser.email,
            name: targetUser.name,
            temp_password: '',
            success: false,
            error: recoverResult.error
          });
          continue;
        }

        console.log(`[RECOVER] ✅ ${targetUser.email} recuperado com sucesso`);

        results.push({
          user_id: targetUser.user_id,
          email: targetUser.email,
          name: targetUser.name,
          temp_password: tempPassword,
          success: true
        });

      } catch (error: any) {
        console.error(`[RECOVER] Erro inesperado para ${targetUser.email}:`, error);
        results.push({
          user_id: targetUser.user_id,
          email: targetUser.email,
          name: targetUser.name,
          temp_password: '',
          success: false,
          error: error.message
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;

    console.log(`[RECOVER] Concluído: ${successCount} sucesso, ${failureCount} falhas`);

    return new Response(
      JSON.stringify({
        success: true,
        recovered: results,
        summary: {
          total: results.length,
          success: successCount,
          failed: failureCount
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('[RECOVER] Erro geral:', error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

function generateStrongPassword(): string {
  const length = 12;
  const charset = {
    uppercase: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
    lowercase: 'abcdefghjkmnpqrstuvwxyz',
    numbers: '23456789',
    symbols: '!@#$%&*'
  };
  
  let password = '';
  password += charset.uppercase[Math.floor(Math.random() * charset.uppercase.length)];
  password += charset.lowercase[Math.floor(Math.random() * charset.lowercase.length)];
  password += charset.numbers[Math.floor(Math.random() * charset.numbers.length)];
  password += charset.symbols[Math.floor(Math.random() * charset.symbols.length)];
  
  const allChars = charset.uppercase + charset.lowercase + charset.numbers + charset.symbols;
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  return password.split('').sort(() => Math.random() - 0.5).join('');
}