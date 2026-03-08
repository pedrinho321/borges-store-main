import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

async function verifySignature(req: Request, body: string): Promise<boolean> {
  const secret = Deno.env.get('MERCADO_PAGO_WEBHOOK_SECRET');
  if (!secret) {
    console.error('MERCADO_PAGO_WEBHOOK_SECRET not configured');
    return false;
  }

  // Mercado Pago sends x-signature and x-request-id headers
  const xSignature = req.headers.get('x-signature');
  const xRequestId = req.headers.get('x-request-id');

  if (!xSignature || !xRequestId) {
    console.error('Missing x-signature or x-request-id headers');
    return false;
  }

  // Parse ts and v1 from x-signature: "ts=...,v1=..."
  const parts: Record<string, string> = {};
  xSignature.split(',').forEach((part) => {
    const [key, value] = part.trim().split('=');
    if (key && value) parts[key] = value;
  });

  const ts = parts['ts'];
  const v1 = parts['v1'];
  if (!ts || !v1) {
    console.error('Malformed x-signature header');
    return false;
  }

  // Extract data.id from body
  let dataId = '';
  try {
    const parsed = JSON.parse(body);
    dataId = parsed?.data?.id?.toString() || '';
  } catch {
    return false;
  }

  // Build the manifest string as per MP docs
  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;

  // HMAC-SHA256
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(manifest));
  const hex = Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2, '0')).join('');

  return hex === v1;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const bodyText = await req.text();

    // Verify webhook signature
    const isValid = await verifySignature(req, bodyText);
    if (!isValid) {
      console.error('Invalid webhook signature - rejecting request');
      return new Response(JSON.stringify({ error: 'Invalid signature' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = JSON.parse(bodyText);
    const { action, data } = body;

    if (action === 'payment.updated' || action === 'payment.created') {
      const paymentId = data?.id;
      if (!paymentId) {
        return new Response(JSON.stringify({ error: 'Missing payment id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      const status = data?.status === 'approved' ? 'approved' : data?.status === 'rejected' ? 'rejected' : 'pending';

      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      );

      const { error } = await supabase
        .from('orders')
        .update({ payment_status: status })
        .eq('mercado_pago_id', `mp_${paymentId}`);

      if (error) {
        console.error('Error updating order:', error);
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
