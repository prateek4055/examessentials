import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createHmac } from "https://deno.land/std@0.168.0/node/crypto.ts";

const ALLOWED_ORIGINS = ["https://examessentials.in", "http://localhost"];

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return true;
  return ALLOWED_ORIGINS.some(
    (allowed) => origin === allowed || origin.startsWith(allowed) || origin.includes("examessentials.in") || origin.includes("localhost")
  );
}

function getCorsHeaders(origin: string | null): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin && isAllowedOrigin(origin) ? origin : "https://examessentials.in",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
}

const EXPECTED_SUBUNITS: Record<"semester" | "lifetime", Record<"INR" | "USD", number>> = {
  semester: { INR: 49900, USD: 900 },
  lifetime: { INR: 99900, USD: 2900 },
};

serve(async (req) => {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (!isAllowedOrigin(origin)) {
    return new Response(JSON.stringify({ verified: false, error: "Forbidden origin" }), {
      status: 403,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const RAZORPAY_KEY_ID = Deno.env.get("RAZORPAY_KEY_ID");
    const RAZORPAY_KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Server payment credentials missing");
    }

    // 1. Authenticate caller JWT
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) {
      return new Response(JSON.stringify({ verified: false, error: "Authentication required" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const serviceClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const anonClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY);
    const { data: authData, error: authErr } = await anonClient.auth.getUser(token);
    const user = authData?.user;
    if (authErr || !user) {
      return new Response(JSON.stringify({ verified: false, error: "Invalid session" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = await req.json();
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || (plan !== "semester" && plan !== "lifetime")) {
      return new Response(JSON.stringify({ verified: false, error: "Missing required verification fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Verify Razorpay HMAC SHA256 signature
    const expectedSig = createHmac("sha256", RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSig !== razorpay_signature) {
      return new Response(JSON.stringify({ verified: false, error: "Invalid payment signature" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 3. Authoritatively fetch order from Razorpay API & verify paid amount/currency match plan
    const rzpResp = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpay_order_id)}`, {
      headers: { Authorization: `Basic ${btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`)}` },
    });
    if (!rzpResp.ok) {
      throw new Error("Could not verify Razorpay order");
    }
    const rzpOrder = await rzpResp.json();
    const orderCurrency = String(rzpOrder.currency || "").toUpperCase() as "INR" | "USD";
    const expectedSubunit = EXPECTED_SUBUNITS[plan][orderCurrency];
    if (!expectedSubunit || Number(rzpOrder.amount) < expectedSubunit || Number(rzpOrder.amount_paid || 0) < expectedSubunit) {
      return new Response(JSON.stringify({ verified: false, error: "Payment amount or currency mismatch" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 4. Upgrade profile & mark order paid using Service Role
    const expiresAt = plan === "semester" ? new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString() : null;
    const { data: existingProfile } = await serviceClient
      .from("medanat_profiles")
      .select("badges")
      .eq("id", user.id)
      .maybeSingle();

    const badges = Array.from(new Set([...(Array.isArray(existingProfile?.badges) ? existingProfile.badges : []), "pro_member"]));

    await serviceClient.from("medanat_orders").upsert(
      {
        user_id: user.id,
        plan,
        currency: orderCurrency,
        amount: Math.round(Number(rzpOrder.amount) / 100),
        razorpay_order_id,
        razorpay_payment_id,
        status: "paid",
      },
      { onConflict: "razorpay_order_id" }
    );

    const { error: updErr } = await serviceClient
      .from("medanat_profiles")
      .update({
        plan,
        plan_expires_at: expiresAt,
        badges,
        razorpay_order_id,
        razorpay_payment_id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (updErr) throw updErr;

    return new Response(JSON.stringify({ verified: true, plan, expiresAt }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Payment verification failed";
    return new Response(JSON.stringify({ verified: false, error: message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
