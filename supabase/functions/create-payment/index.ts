import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const body = await req.json();
    const { order_id, payment_method } = body;

    if (!order_id) {
      return new Response(JSON.stringify({ error: 'Missing order_id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Verify order ownership using the authenticated client (respects RLS)
    const { data: order, error: ownerErr } = await supabase
      .from('orders')
      .select('id, user_id')
      .eq('id', order_id)
      .eq('user_id', user.id)
      .single();

    if (ownerErr || !order) {
      return new Response(JSON.stringify({ error: 'Forbidden: order not found or not yours' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // TODO: Replace with real Mercado Pago API call using MERCADO_PAGO_ACCESS_TOKEN
    // const mpAccessToken = Deno.env.get('MERCADO_PAGO_ACCESS_TOKEN');
    
    const mockResponse: Record<string, unknown> = {
      payment_id: `mp_${Date.now()}`,
      status: 'pending',
      payment_method,
    };

    if (payment_method === 'pix') {
      mockResponse.qr_code = 'mock_qr_code_base64';
      mockResponse.qr_code_text = '00020126580014br.gov.bcb.pix...mock';
      mockResponse.expires_at = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    } else if (payment_method === 'boleto') {
      mockResponse.boleto_url = 'https://example.com/boleto/mock';
      mockResponse.barcode = '23793.38128 60000.000003 00000.000402 1 84340000010000';
    }

    // Update order with mock MP id — ownership already verified above
    const serviceClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );
    await serviceClient.from('orders').update({ mercado_pago_id: mockResponse.payment_id as string }).eq('id', order_id);

    return new Response(JSON.stringify(mockResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
