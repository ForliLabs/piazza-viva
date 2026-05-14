import { getCurrentUser, loginUser, logout, registerUser } from "@/lib/auth";
import {
  checkBruteForce,
  checkRateLimit,
  getClientIP,
  isSameOriginRequest,
  RATE_LIMITS,
  rateLimitResponse,
  recordFailedLogin,
  recordSuccessfulLogin,
  sanitizeInput,
} from "@/lib/security";
import { validateAuthInput } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return Response.json({ error: "Origine della richiesta non valida." }, { status: 403 });
    }

    const rawBody = (await request.json()) as Record<string, unknown>;
    const validation = validateAuthInput(rawBody);
    if (!validation.success) {
      return Response.json({ error: validation.error }, { status: 400 });
    }

    const { action, email, password, name, role } = validation.data;

    if (action === "logout") {
      await logout();
      return Response.json({ ok: true });
    }

    const clientIp = getClientIP(request);
    const rateLimit = checkRateLimit(`auth:${clientIp}`, RATE_LIMITS.auth);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit);
    }

    if (action === "register") {
      const sanitizedName = sanitizeInput(name || "");
      if (sanitizedName.length < 2) {
        return Response.json({ error: "Nome troppo corto" }, { status: 400 });
      }

      const user = await registerUser(
        email || "",
        password || "",
        sanitizedName,
        (role as "user" | "organizer" | undefined) || "user",
      );
      return Response.json(
        { user: { id: user.id, email: user.email, name: user.name, role: user.role } },
        { status: 201 },
      );
    }

    const bruteForce = checkBruteForce(email || "");
    if (!bruteForce.allowed) {
      return Response.json(
        {
          error: `Troppi tentativi di accesso. Riprova tra ${Math.ceil(
            (bruteForce.retryAfterMs || 0) / 1000,
          )} secondi.`,
        },
        { status: 429 },
      );
    }

    try {
      const user = await loginUser(email || "", password || "");
      recordSuccessfulLogin(email || "");
      return Response.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    } catch (error) {
      recordFailedLogin(email || "");
      throw error;
    }
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore imprevisto." },
      { status: 400 },
    );
  }
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ user: null });
  }
  return Response.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      interests: user.interests,
      bio: user.bio,
    },
  });
}
