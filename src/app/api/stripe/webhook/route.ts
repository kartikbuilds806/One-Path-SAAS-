import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "dummy_key");
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "http://localhost:54321",
  process.env.SUPABASE_SERVICE_ROLE_KEY || "dummy_key"
);

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "Stripe signature missing" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    const rawBody = await req.text();
    event = stripe.webhooks.constructEvent(
      rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || "dummy_webhook_secret"
    );
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      const subscriptionId = session.subscription as string;
      const customerId = session.customer as string;

      let tier = "free";
      let status = "inactive";

      if (event.type !== "customer.subscription.deleted") {
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        status = subscription.status;

        const priceId = subscription.items.data[0].price.id;
        if (priceId === process.env.STRIPE_PRICE_PRO) {
          tier = "pro";
        } else if (priceId === process.env.STRIPE_PRICE_TEAM) {
          tier = "team";
        }
      }

      const email = session.customer_details ? session.customer_details.email : null;

      if (email) {
        await supabase
          .from("profiles")
          .update({
            stripe_customer_id: customerId,
            subscription_tier: tier,
            subscription_status: status,
          })
          .eq("email", email);
      } else {
        await supabase
          .from("profiles")
          .update({
            subscription_tier: tier,
            subscription_status: status,
          })
          .eq("stripe_customer_id", customerId);
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error(`Error handling webhook: ${err.message}`);
    return NextResponse.json({ error: "Webhook execution error" }, { status: 500 });
  }
}
export const dynamic = "force-dynamic";
export const revalidate = 0;
