import { validateImage, uploadImage } from "@/lib/upload";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, RATE_LIMITS, rateLimitResponse } from "@/lib/security";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Devi effettuare il login." }, { status: 401 });
  }

  const rateLimit = checkRateLimit(`upload:${user.id}`, RATE_LIMITS.upload);
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit);
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return Response.json({ error: "Nessun file fornito." }, { status: 400 });
    }

    const validationError = validateImage(file);
    if (validationError) {
      return Response.json({ error: validationError }, { status: 400 });
    }

    const result = await uploadImage(file);

    return Response.json({ success: true, ...result });
  } catch (error) {
    console.error("[Upload] Error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Upload fallito." },
      { status: 500 },
    );
  }
}
