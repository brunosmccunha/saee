import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Arquivar notificações com mais de 6 meses
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const { data, error } = await supabaseClient
      .from('notifications')
      .update({
        archived: true,
        archived_at: new Date().toISOString(),
        archived_by: null // NULL indica arquivamento automático
      })
      .eq('archived', false)
      .lt('created_at', sixMonthsAgo.toISOString());

    if (error) throw error;

    console.log(`✅ Arquivadas ${data?.length || 0} notificações antigas`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        archived_count: data?.length || 0,
        cutoff_date: sixMonthsAgo.toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('❌ Erro ao arquivar notificações:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
