import { cookies } from "next/headers";
import { locales, type Locale } from "@/lib/i18n";

export async function POST(request: Request) {
  const body = (await request.json()) as { locale: string };

  if (!body.locale || !locales.includes(body.locale as Locale)) {
    return Response.json({ error: "Lingua non supportata." }, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set("pv_locale", body.locale, {
    maxAge: 365 * 24 * 60 * 60,
    path: "/",
    sameSite: "lax",
  });

  return Response.json({ ok: true, locale: body.locale });
}
