import { prisma } from "@/lib/db";

export type JobType =
  | "digest_send"
  | "event_reminder"
  | "recommendation_refresh"
  | "scraper_run"
  | "stripe_reconciliation"
  | "social_signal_ingest"
  | "event_memory_generate";

export type JobStatus = "pending" | "running" | "completed" | "failed" | "cancelled";

export async function enqueueJob(params: {
  type: JobType;
  payload?: Record<string, unknown>;
  scheduledAt?: Date;
  idempotencyKey?: string;
  maxRetries?: number;
}) {
  // Idempotency: skip if job with same key already exists and is pending/running
  if (params.idempotencyKey) {
    const existing = await prisma.job.findUnique({
      where: { idempotencyKey: params.idempotencyKey },
    });
    if (existing && (existing.status === "pending" || existing.status === "running")) {
      return existing;
    }
  }

  return prisma.job.create({
    data: {
      type: params.type,
      payload: params.payload ? JSON.stringify(params.payload) : null,
      scheduledAt: params.scheduledAt || new Date(),
      idempotencyKey: params.idempotencyKey,
      maxRetries: params.maxRetries ?? 3,
    },
  });
}

export async function processNextJob(): Promise<{
  processed: boolean;
  jobId?: string;
  type?: string;
  error?: string;
}> {
  // Find the next pending job that's due
  const job = await prisma.job.findFirst({
    where: {
      status: "pending",
      scheduledAt: { lte: new Date() },
    },
    orderBy: { scheduledAt: "asc" },
  });

  if (!job) return { processed: false };

  const claim = await prisma.job.updateMany({
    where: { id: job.id, status: "pending" },
    data: { status: "running", startedAt: new Date() },
  });

  if (claim.count === 0) {
    return { processed: false };
  }

  try {
    const payload = job.payload ? JSON.parse(job.payload) : {};
    await executeJob(job.type as JobType, payload);

    await prisma.job.update({
      where: { id: job.id },
      data: { status: "completed", completedAt: new Date() },
    });

    return { processed: true, jobId: job.id, type: job.type };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    const shouldRetry = job.retryCount < job.maxRetries;

    await prisma.job.update({
      where: { id: job.id },
      data: {
        status: shouldRetry ? "pending" : "failed",
        error: errorMessage,
        retryCount: { increment: 1 },
        scheduledAt: shouldRetry
          ? new Date(Date.now() + Math.pow(2, job.retryCount) * 60000) // exponential backoff
          : undefined,
      },
    });

    return { processed: true, jobId: job.id, type: job.type, error: errorMessage };
  }
}

async function executeJob(type: JobType, payload: Record<string, unknown>) {
  switch (type) {
    case "digest_send":
      await executeDigestSend();
      break;
    case "event_reminder":
      await executeEventReminder(payload);
      break;
    case "recommendation_refresh":
      await executeRecommendationRefresh();
      break;
    case "scraper_run": {
      const { runAllScrapers } = await import("@/lib/scrapers");
      const results = await runAllScrapers();
      console.log(
        `[Job] Scraper run completed: ${results.totalIngested} ingested, ${results.totalDuplicates} duplicates, ${results.totalErrors} errors across ${results.sources} sources`,
      );
      break;
    }
    case "stripe_reconciliation":
      await executeStripeReconciliation();
      break;
    case "social_signal_ingest":
      await executeSocialSignalIngest(payload);
      break;
    case "event_memory_generate":
      await executeEventMemoryGenerate(payload);
      break;
    default:
      throw new Error(`Unknown job type: ${type}`);
  }
}

async function executeDigestSend() {
  const { generateDigest } = await import("@/lib/digest");
  const { sendDigestEmail } = await import("@/lib/email");

  const digest = await generateDigest();
  const allEvents = [...digest.tonight.events, ...digest.weekend.events, ...digest.thisWeek.events];

  if (allEvents.length === 0) {
    console.log("[Job] No events for digest, skipping");
    return;
  }

  const users = await prisma.user.findMany({
    where: {
      email: { not: "" },
      NOT: {
        notificationPreferences: {
          some: { channel: "email", category: "digest", enabled: false },
        },
      },
    },
    select: { email: true, name: true },
    take: 100,
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it";

  for (const user of users) {
    await sendDigestEmail({
      to: user.email,
      name: user.name || "Utente",
      digestTitle: "Questa settimana a Forlì",
      events: allEvents.slice(0, 8).map((e) => ({
        title: e.title,
        date: new Date(e.startDate).toLocaleDateString("it-IT", {
          weekday: "long",
          day: "numeric",
          month: "long",
          hour: "2-digit",
          minute: "2-digit",
        }),
        venue: e.venue,
        url: `${baseUrl}/events/${e.id}`,
        price: e.price ? `€${e.price}` : "Gratis",
        category: e.category,
      })),
    });
  }

  console.log(`[Job] Digest sent to ${users.length} users`);
}

async function executeEventReminder(payload: Record<string, unknown>) {
  const { sendEventReminder } = await import("@/lib/email");
  const eventId = payload.eventId as string | undefined;

  // Find events starting in the next 2-3 hours
  const from = new Date(Date.now() + 1.5 * 60 * 60 * 1000);
  const to = new Date(Date.now() + 2.5 * 60 * 60 * 1000);

  const where = eventId
    ? { id: eventId, status: "published" }
    : { status: "published", startDate: { gte: from, lte: to } };

  const events = await prisma.event.findMany({
    where,
    include: {
      attendances: {
        where: { type: "going" },
        include: { user: { select: { email: true, name: true } } },
      },
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it";
  let sent = 0;

  for (const event of events) {
    for (const attendance of event.attendances) {
      await sendEventReminder({
        to: attendance.user.email,
        name: attendance.user.name || "Utente",
        eventTitle: event.title,
        eventDate: event.startDate.toLocaleDateString("it-IT", {
          weekday: "long",
          day: "numeric",
          month: "long",
          hour: "2-digit",
          minute: "2-digit",
        }),
        eventVenue: event.venue,
        eventUrl: `${baseUrl}/events/${event.id}`,
      });
      sent++;
    }
  }

  console.log(`[Job] Sent ${sent} event reminders for ${events.length} events`);
}

async function executeRecommendationRefresh() {
  const users = await prisma.user.findMany({
    where: { interests: { not: "" } },
    select: { id: true },
    take: 50,
  });

  const events = await prisma.event.findMany({
    where: { status: "published", startDate: { gte: new Date() } },
    select: { id: true, category: true },
    take: 50,
  });

  const { calculateUserAffinity } = await import("@/lib/recommendations");

  const recommendations = [] as Array<{ userId: string; eventId: string; score: number; reason: string | null }>;

  for (const user of users) {
    for (const event of events) {
      const { score, reason } = await calculateUserAffinity(user.id, event.id, event.category);
      recommendations.push({ userId: user.id, eventId: event.id, score, reason: reason || null });
    }
  }

  if (recommendations.length > 0) {
    await prisma.$transaction([
      prisma.recommendation.deleteMany({
        where: {
          userId: { in: users.map((user) => user.id) },
          eventId: { in: events.map((event) => event.id) },
        },
      }),
      prisma.recommendation.createMany({
        data: recommendations,
      }),
    ]);
  }

  console.log(`[Job] Refreshed recommendations for ${users.length} users × ${events.length} events`);
}

async function executeStripeReconciliation() {
  // Find tickets stuck in pending_payment for more than 1 hour
  const cutoff = new Date(Date.now() - 60 * 60 * 1000);
  const staleTickets = await prisma.ticket.updateMany({
    where: {
      status: "pending_payment",
      createdAt: { lt: cutoff },
    },
    data: { status: "cancelled" },
  });

  console.log(`[Job] Reconciled ${staleTickets.count} stale payment tickets`);
}

async function executeSocialSignalIngest(payload: Record<string, unknown>) {
  const { ingestSocialSignal } = await import("@/lib/social-signals");
  await ingestSocialSignal({
    sourceId: payload.sourceId as string | undefined,
    platform: (payload.platform as string) || "telegram",
    channelName: payload.channelName as string | undefined,
    signalText: (payload.signalText as string) || "",
    sourceUrl: payload.sourceUrl as string | undefined,
  });
}

async function executeEventMemoryGenerate(payload: Record<string, unknown>) {
  const eventId = payload.eventId as string | undefined;
  if (!eventId) return;
  const { generateEventMemory } = await import("@/lib/memory");
  await generateEventMemory(eventId);
}

export async function getJobStats() {
  const [total, pending, running, completed, failed] = await Promise.all([
    prisma.job.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.job.count({ where: { status: "running" } }),
    prisma.job.count({ where: { status: "completed" } }),
    prisma.job.count({ where: { status: "failed" } }),
  ]);

  return { total, pending, running, completed, failed };
}

export async function getRecentJobs(limit = 20) {
  return prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function retryJob(jobId: string) {
  return prisma.job.update({
    where: { id: jobId },
    data: { status: "pending", error: null, scheduledAt: new Date() },
  });
}

export async function scheduleRecurringJobs() {
  const now = new Date();
  const today = now.toISOString().split("T")[0];

  // Schedule digest for Friday 16:00
  if (now.getDay() === 5) {
    await enqueueJob({
      type: "digest_send",
      idempotencyKey: `digest_${today}`,
    });
  }

  // Schedule event reminders (check every run)
  await enqueueJob({
    type: "event_reminder",
    idempotencyKey: `reminder_${today}_${now.getHours()}`,
  });

  // Nightly recommendation refresh (at midnight)
  if (now.getHours() === 0) {
    await enqueueJob({
      type: "recommendation_refresh",
      idempotencyKey: `recs_${today}`,
    });
  }

  // Stripe reconciliation daily at 3am
  if (now.getHours() === 3) {
    await enqueueJob({
      type: "stripe_reconciliation",
      idempotencyKey: `stripe_recon_${today}`,
    });
  }

  // Scraper every 6 hours
  const sixHourBlock = Math.floor(now.getHours() / 6);
  await enqueueJob({
    type: "scraper_run",
    idempotencyKey: `scraper_${today}_${sixHourBlock}`,
  });
}
