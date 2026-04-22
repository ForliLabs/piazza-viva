import { handleWebhookEvent } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const payload = await request.text();
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return Response.json({ error: "Missing signature" }, { status: 400 });
    }

    const result = await handleWebhookEvent(payload, signature);
    return Response.json(result);
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Webhook error" },
      { status: 400 },
    );
  }
}
