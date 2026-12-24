import { createClient } from "npm:@supabase/supabase-js@2.89.0";
import { quote, verified } from "./validation.js";

const headers = {
  "Access-Control-Allow-Origin": "https://examessentials.in",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (data: unknown, status = 200) => Response.json(data, { headers, status });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } });

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return reply({}, 405);
  try {
    const token = req.headers.get("Authorization")?.match(/^Bearer (.+)$/i)?.[1];
    const user = token && (await db.auth.getUser(token)).data.user;
    if (!user) return reply({}, 401);
    const keyId = Deno.env.get("RAZORPAY_KEY_ID");
    const secret = Deno.env.get("RAZORPAY_KEY_SECRET");
    if (!keyId || !secret) return reply({}, 503);
    const api = async (path: string, body?: object) => {
      const res = await fetch("https://api.razorpay.com/v1/" + path, {
        method: body ? "POST" : "GET",
        headers: { Authorization: "Basic " + btoa(keyId + ":" + secret), "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) throw Error("Gateway unavailable");
      return res.json();
    };
    const input = await req.json();
    if (input.action === "create") {
      const { items, amount } = quote(input.items);
      if (amount !== input.expectedPaise) return reply({ error: "Price changed" }, 409);
      const field = (name: string, optional = false) => {
        const value = input.shipping[name] ?? "";
        if (typeof value !== "string" || value.length > 500 || (!optional && !value.trim())) throw Error("Invalid address");
        return value.trim();
      };
      const payload = { items, customer_name: field("name"), customer_email: field("email"),
        customer_phone: field("phone"), address_line1: field("addressLine1"),
        address_line2: field("addressLine2", true), landmark: field("landmark", true),
        city: field("city"), state: field("state"), pincode: field("pincode") };
      if (!/^[1-9][0-9]{5}$/.test(payload.pincode)) return reply({}, 400);
      const order = await api("orders", { amount, currency: "INR", receipt: crypto.randomUUID(),
        notes: { type: "poster_order", payment_plan: "full" } });
      if (order.amount !== amount || order.currency !== "INR") return reply({}, 502);
      const { error } = await db.from("poster_checkouts").insert({
        order_id: order.id, user_id: user.id, amount, payload
      });
      if (error) return reply({}, 503);
      return reply({ orderId: order.id, amount, keyId });
    }
    const { orderId, paymentId, signature } = input;
    if (input.action !== "verify" || !/^order_[a-zA-Z0-9]+$/.test(orderId) ||
        !/^pay_[a-zA-Z0-9]+$/.test(paymentId)) return reply({}, 400);
    const { data: order } = await db.from("poster_checkouts").select("*")
      .eq("user_id", user.id).eq("order_id", orderId).single();
    if (!order || !await verified(secret, order, paymentId, signature, await api("payments/" + paymentId)))
      return reply({}, 409);
    const { data, error } = await db.from("poster_orders").insert({
      ...order.payload, user_id: user.id, total_amount: order.amount / 100,
      amount_paid: order.amount / 100, balance_due: 0, payment_plan: "full",
      payment_status: "completed", razorpay_order_id: order.order_id, razorpay_payment_id: paymentId
    }).select("id").single();
    if (error) return reply({}, 409);
    await db.from("poster_checkouts").delete().eq("order_id", order.order_id);
    return reply({ id: data.id });
  } catch {
    return reply({ error: "Checkout could not be confirmed" }, 400);
  }
});
