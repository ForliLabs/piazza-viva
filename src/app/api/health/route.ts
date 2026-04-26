import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const checks: Record<string, { ok: boolean; message?: string }> = {};

  // Database connectivity
  try {
    await prisma.user.count();
    checks.database = { ok: true };
  } catch (err) {
    checks.database = { ok: false, message: err instanceof Error ? err.message : "DB error" };
  }

  // Environment variables
  checks.stripe = { ok: !!process.env.STRIPE_SECRET_KEY, message: process.env.STRIPE_SECRET_KEY ? undefined : "Not configured" };
  checks.email = { ok: !!process.env.RESEND_API_KEY, message: process.env.RESEND_API_KEY ? undefined : "Not configured" };
  checks.baseUrl = { ok: !!process.env.NEXT_PUBLIC_BASE_URL };

  const allOk = Object.values(checks).every((c) => c.ok);

  return Response.json(
    { status: allOk ? "healthy" : "degraded", checks, timestamp: new Date().toISOString() },
    { status: allOk ? 200 : 503 },
  );
}
