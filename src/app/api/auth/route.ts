import { getCurrentUser, loginUser, logout, registerUser } from "@/lib/auth";
import {
  checkBruteForce,
  checkRateLimit,
  getClientIP,
  RATE_LIMITS,
  rateLimitResponse,
  recordFailedLogin,
  recordSuccessfulLogin,
} from "@/lib/security";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    action: "login" | "register" | "logout";
    email?: string;
    password?: string;
    name?: string;
  };

  try {
    if (body.action === "logout") {
      await logout();
      return Response.json({ ok: true });
    }

    const clientIp = getClientIP(request);
    const rateLimit = checkRateLimit(`auth:${clientIp}`, RATE_LIMITS.auth);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit);
    }

    const normalizedEmail = body.email?.trim().toLowerCase();

    if (body.action === "register") {
      if (!normalizedEmail || !body.password || !body.name) {
        return Response.json({ error: "Compila tutti i campi." }, { status: 400 });
      }

      const user = await registerUser(normalizedEmail, body.password, body.name.trim());
      return Response.json(
        { user: { id: user.id, email: user.email, name: user.name } },
        { status: 201 },
      );
    }

    if (body.action === "login") {
      if (!normalizedEmail || !body.password) {
        return Response.json({ error: "Inserisci email e password." }, { status: 400 });
      }

      const bruteForce = checkBruteForce(normalizedEmail);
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
        const user = await loginUser(normalizedEmail, body.password);
        recordSuccessfulLogin(normalizedEmail);
        return Response.json({ user: { id: user.id, email: user.email, name: user.name } });
      } catch (error) {
        recordFailedLogin(normalizedEmail);
        throw error;
      }
    }

    return Response.json({ error: "Azione non valida." }, { status: 400 });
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
