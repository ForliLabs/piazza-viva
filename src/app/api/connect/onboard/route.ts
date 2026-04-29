import { getCurrentUser } from "@/lib/auth";
import { createConnectOnboardingLink, completeOnboarding } from "@/lib/stripe-connect";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "organizer" && user.role !== "admin")) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { returnUrl } = (await request.json()) as { returnUrl?: string };
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it";
    const url = await createConnectOnboardingLink(user.id, returnUrl || `${baseUrl}/dashboard`);

    return Response.json({ url });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore onboarding" },
      { status: 400 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

    await completeOnboarding(user.id);
    return Response.json({ success: true });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
