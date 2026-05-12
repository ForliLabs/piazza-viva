import { scheduleRecurringJobs, processNextJob } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // Verify cron secret for production security
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    if (process.env.NODE_ENV === "production") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
  } else if (authHeader !== `Bearer ${cronSecret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Schedule any recurring jobs that are due
    await scheduleRecurringJobs();

    // Process up to 5 pending jobs per cron tick
    const results = [];
    for (let i = 0; i < 5; i++) {
      const result = await processNextJob();
      results.push(result);
      if (!result.processed) break;
    }

    return Response.json({
      ok: true,
      processed: results.filter((r) => r.processed).length,
      results,
    });
  } catch (error) {
    console.error("[Cron] Error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Cron error" },
      { status: 500 },
    );
  }
}
