import { getJobStats, getRecentJobs, retryJob } from "@/lib/jobs";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Non autorizzato." }, { status: 403 });
  }

  const [stats, recentJobs] = await Promise.all([
    getJobStats(),
    getRecentJobs(50),
  ]);

  return Response.json({ stats, jobs: recentJobs });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Non autorizzato." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { action: string; jobId?: string };

    if (body.action === "retry" && body.jobId) {
      const job = await retryJob(body.jobId);
      return Response.json({ job });
    }

    return Response.json({ error: "Azione non valida." }, { status: 400 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Errore." },
      { status: 400 },
    );
  }
}
