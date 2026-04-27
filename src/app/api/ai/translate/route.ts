import { translateToEnglish, translateToItalian } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      text: string;
      direction: "it_to_en" | "en_to_it";
    };

    if (!body.text?.trim()) {
      return Response.json({ error: "Testo mancante." }, { status: 400 });
    }

    const translated =
      body.direction === "it_to_en"
        ? await translateToEnglish(body.text)
        : await translateToItalian(body.text);

    return Response.json({ translated, direction: body.direction });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore." },
      { status: 400 },
    );
  }
}
