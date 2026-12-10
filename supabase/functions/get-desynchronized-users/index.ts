import { createClient } from 'jsr:@supabase/supabase-js@2';
import { getCaller, isSystemAdmin, json } from '../_shared/authz.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface DesynchronizedUser {
  user_id: string;
  name: string;
  email: string;
  type: string;
  identifier: string;
  created_at: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('🔍 [get-desynchronized-users] Iniciando busca de usuários dessincronizados');

    // Criar cliente Supabase com service role
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const caller = await getCaller(supabaseAdmin, req);
    if (!caller) return json({ success: false, error: 'Não autenticado', users: [], count: 0 }, 401, corsHeaders);
    if (!(await isSystemAdmin(supabaseAdmin, caller.authUser.email!))) {
      return json({ success: false, error: 'Acesso negado', users: [], count: 0 }, 403, corsHeaders);
    }

    // Chamar a função SQL que retorna usuários dessincronizados
    const { data, error } = await supabaseAdmin.rpc('get_desynchronized_users');

    if (error) {
      console.error('❌ Erro ao buscar usuários dessincronizados:', error);
      throw error;
    }

    const users = data as DesynchronizedUser[];
    console.log(`✅ Encontrados ${users.length} usuários dessincronizados`);

    return new Response(
      JSON.stringify({
        success: true,
        users,
        count: users.length,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error('❌ Erro no edge function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        users: [],
        count: 0,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
