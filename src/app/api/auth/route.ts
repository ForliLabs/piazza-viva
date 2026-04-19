import { loginUser, registerUser, logout, getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action: "login" | "register" | "logout";
      email?: string;
      password?: string;
      name?: string;
    };

    if (body.action === "logout") {
      await logout();
      return Response.json({ ok: true });
    }

    if (body.action === "register") {
      if (!body.email || !body.password || !body.name) {
        return Response.json(
          { error: "Compila tutti i campi." },
          { status: 400 },
        );
      }
      const user = await registerUser(body.email, body.password, body.name);
      return Response.json({ user: { id: user.id, email: user.email, name: user.name } }, { status: 201 });
    }

    if (body.action === "login") {
      if (!body.email || !body.password) {
        return Response.json(
          { error: "Inserisci email e password." },
          { status: 400 },
        );
      }
      const user = await loginUser(body.email, body.password);
      return Response.json({ user: { id: user.id, email: user.email, name: user.name } });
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
