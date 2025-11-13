import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase Admin client with service role key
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

    const { userId, newPassword } = await req.json();

    if (!userId || !newPassword) {
      return new Response(
        JSON.stringify({ error: 'userId e newPassword são obrigatórios' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`🔐 Resetando senha para usuário ID: ${userId}`);

    // 1. Buscar dados do usuário na tabela users
    const { data: userData, error: userError } = await supabaseAdmin
      .from('users')
      .select('email, id')
      .eq('id', userId)
      .single();

    if (userError || !userData) {
      console.error('❌ Erro ao buscar usuário:', userError);
      return new Response(
        JSON.stringify({ error: 'Usuário não encontrado na tabela users' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`📧 Email: ${userData.email}, ID: ${userData.id}`);

    // 2. ESTRATÉGIA: Tentar atualizar PRIMEIRO (assume que usuário existe no auth)
    console.log('🔄 Tentando atualizar senha no auth.users...');
    
    const { data: updateData, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      userId,
      { password: newPassword }
    );

    if (updateError) {
      // Se erro for "user not found", tentar criar
      if (updateError.message?.includes('not found') || updateError.status === 404) {
        console.log('⚠️ Usuário não existe no auth, tentando criar...');
        
        const { data: newAuthUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: userData.email,
          password: newPassword,
          email_confirm: true,
          user_metadata: {
            created_via: 'reset_password_function'
          }
        });

        if (createError) {
          console.error('❌ Erro ao criar usuário:', createError);
          
          // Se erro for "email já existe", buscar ID correto pelo email
          if (createError.message?.includes('already been registered')) {
            console.log('⚠️ Email já registrado, buscando ID correto...');
            
            // Buscar usuário pelo email (paginado)
            let page = 1;
            let foundUser = null;
            const perPage = 1000;
            
            while (!foundUser && page <= 10) { // Limite de 10 páginas = 10.000 usuários
              const { data: { users: authUsers }, error: listError } = await supabaseAdmin.auth.admin.listUsers({
                page,
                perPage
              });
              
              if (listError) break;
              
              foundUser = authUsers.find(u => u.email === userData.email);
              if (!foundUser && authUsers.length < perPage) break; // Última página
              page++;
            }
            
            if (foundUser) {
              console.log(`✅ Usuário encontrado no auth com ID: ${foundUser.id}`);
              
              // Sincronizar ID na tabela users
              if (foundUser.id !== userId) {
                console.log('🔧 Sincronizando ID inconsistente...');
                const { error: syncError } = await supabaseAdmin
                  .from('users')
                  .update({ id: foundUser.id })
                  .eq('id', userId);
                
                if (syncError) {
                  console.error('❌ Erro ao sincronizar ID:', syncError);
                } else {
                  console.log('✅ ID sincronizado');
                }
              }
              
              // Agora atualizar senha com ID correto
              const { error: retryError } = await supabaseAdmin.auth.admin.updateUserById(
                foundUser.id,
                { password: newPassword }
              );
              
              if (retryError) {
                console.error('❌ Erro ao atualizar senha após sincronização:', retryError);
                return new Response(
                  JSON.stringify({ error: `Erro ao resetar senha: ${retryError.message}` }),
                  { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                );
              }
              
              console.log('✅ Senha atualizada após sincronização');
            } else {
              return new Response(
                JSON.stringify({ error: 'Não foi possível localizar usuário no auth.users' }),
                { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
              );
            }
          } else {
            return new Response(
              JSON.stringify({ error: `Erro ao criar credenciais: ${createError.message}` }),
              { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        } else {
          console.log('✅ Usuário criado no auth:', newAuthUser.user.id);
          
          // Sincronizar ID se necessário
          if (newAuthUser.user.id !== userId) {
            console.log('🔧 Sincronizando novo ID...');
            await supabaseAdmin
              .from('users')
              .update({ id: newAuthUser.user.id })
              .eq('id', userId);
          }
        }
      } else {
        console.error('❌ Erro ao atualizar senha:', updateError);
        return new Response(
          JSON.stringify({ error: `Erro ao resetar senha: ${updateError.message}` }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    } else {
      console.log('✅ Senha atualizada com sucesso');
    }

    // 3. Atualizar flag na tabela users
    const { error: updateFlagError } = await supabaseAdmin
      .from('users')
      .update({
        force_password_change: true,
        last_password_reset: new Date().toISOString()
      })
      .eq('email', userData.email);

    if (updateFlagError) {
      console.error('❌ Erro ao atualizar flag:', updateFlagError);
    } else {
      console.log('✅ Flag atualizada');
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Senha resetada com sucesso' 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Erro na edge function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
