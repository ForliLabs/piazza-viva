import { getCurrentUser } from "@/lib/auth";
import {
  submitVerification,
  reviewVerification,
  getPendingVerifications,
  getUserVerifications,
  type DocumentType,
} from "@/lib/verification";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

  if (user.role === "admin") {
    const pending = await getPendingVerifications();
    return Response.json({ verifications: pending });
  }

  const verifications = await getUserVerifications(user.id);
  return Response.json({ verifications });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Non autorizzato" }, { status: 401 });

    const body = (await request.json()) as {
      action?: string;
      verificationId?: string;
      decision?: string;
      notes?: string;
      documentType?: DocumentType;
      documentUrl?: string;
      tier?: "verified" | "municipal_partner" | "featured_partner";
    };

    // Admin review action
    if (body.action === "review" && user.role === "admin" && body.verificationId) {
      const result = await reviewVerification(
        body.verificationId,
        user.id,
        body.decision as "approved" | "rejected" | "more_info",
        body.notes,
      );
      return Response.json({ verification: result });
    }

    // Organizer submit verification
    if (!body.documentType || !body.documentUrl) {
      return Response.json({ error: "Tipo documento e URL sono obbligatori" }, { status: 400 });
    }

    const verification = await submitVerification(user.id, {
      documentType: body.documentType,
      documentUrl: body.documentUrl,
      tier: body.tier,
    });

    return Response.json({ verification }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore" },
      { status: 400 },
    );
  }
}
