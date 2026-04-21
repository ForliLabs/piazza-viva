import { generateDigest } from "@/lib/digest";

export const dynamic = "force-dynamic";

export async function GET() {
  const digest = await generateDigest();
  return Response.json(digest);
}
