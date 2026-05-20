import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getProfileCompletionPercentage } from "@/lib/onboarding";
import { getUserPreferences } from "@/lib/notifications";
import { getUserTickets } from "@/lib/tickets";
import { getUserVerifications } from "@/lib/verification";
import type {
  NotificationPreferenceCategory,
  NotificationPreferenceChannel,
} from "@/notification-preferences";
import { EmptyState } from "@/components/empty-states";
import NotificationPreferencesPanel from "@/components/notification-preferences-panel";
import OrganizerVerificationPanel from "@/components/organizer-verification-panel";
import ProfileForm from "@/components/profile-form";
import ProfileProgress from "@/components/profile-progress";
import ProfileTicketCenter from "@/components/profile-ticket-center";

type ProfilePageProps = {
  searchParams: Promise<{ welcome?: string | string[] }>;
};

export const dynamic = "force-dynamic";

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const [user, query] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) {
    redirect("/auth/login");
  }

  const [attendances, tickets, preferences, pushSubscriptions, verifications] = await Promise.all([
    prisma.eventAttendance.findMany({
      where: { userId: user.id },
      include: { event: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    getUserTickets(user.id),
    getUserPreferences(user.id),
    prisma.pushSubscription.count({ where: { userId: user.id } }),
    getUserVerifications(user.id),
  ]);

  const missing = [
    !user.name ? "Aggiungi il tuo nome" : null,
    !user.bio ? "Racconta qualcosa di te" : null,
    !user.interests ? "Seleziona almeno un interesse" : null,
  ].filter(Boolean) as string[];
  const completion = getProfileCompletionPercentage(user);
  const welcome = typeof query.welcome === "string" ? query.welcome === "1" : false;
  const serializedTickets = tickets.map((ticket) => ({
    id: ticket.id,
    qrCode: ticket.qrCode,
    status: ticket.status,
    checkedIn: ticket.checkedIn,
    checkedAt: ticket.checkedAt?.toISOString() || null,
    createdAt: ticket.createdAt.toISOString(),
    price: ticket.price,
    type: ticket.type,
    event: {
      id: ticket.event.id,
      title: ticket.event.title,
      venue: ticket.event.venue,
      startDate: ticket.event.startDate.toISOString(),
      status: ticket.event.status,
    },
  }));

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">
          Il tuo profilo
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">
          Ciao, {user.name || "utente"}
        </h1>
        <p className="mt-2 text-sm text-zinc-600">{user.email}</p>
        <div className="mt-2 inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-700">
          {user.role === "admin"
            ? "Amministratore"
            : user.role === "organizer"
              ? "Organizzatore"
              : "Utente"}
        </div>
        {welcome ? (
          <div className="mt-6 rounded-[24px] border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm leading-6 text-emerald-900">
            Account creato! Completa il profilo scegliendo interessi e bio: sarà il motore dei tuoi suggerimenti personalizzati.
          </div>
        ) : null}
      </section>

      <ProfileProgress percentage={completion} missing={missing} />

      <ProfileForm
        initialName={user.name || ""}
        initialBio={user.bio || ""}
        initialInterests={user.interests || ""}
      />

      <OrganizerVerificationPanel
        role={user.role}
        verificationTier={user.verificationTier}
        initialVerifications={verifications.map((verification) => ({
          id: verification.id,
          documentType: verification.documentType,
          documentUrl: verification.documentUrl,
          status: verification.status,
          reviewNotes: verification.reviewNotes,
          reviewedAt: verification.reviewedAt?.toISOString() || null,
          createdAt: verification.createdAt.toISOString(),
          tier: verification.tier,
        }))}
      />

      <NotificationPreferencesPanel
        initialPreferences={preferences.map((preference) => ({
          id: preference.id,
          channel: preference.channel as NotificationPreferenceChannel,
          category: preference.category as NotificationPreferenceCategory,
          enabled: preference.enabled,
          frequency: preference.frequency,
        }))}
        initialPushSubscribed={pushSubscriptions > 0}
      />

      <ProfileTicketCenter initialTickets={serializedTickets} />

      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-950">I tuoi eventi</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Gli eventi segnati come “Partecipo” o “Mi interessa” restano qui per aiutarti a organizzare la settimana.
            </p>
          </div>
        </div>
        {attendances.length > 0 ? (
          <div className="space-y-3">
            {attendances.map((attendance) => (
              <a
                key={attendance.id}
                href={`/events/${attendance.event.id}`}
                className="flex flex-col gap-3 rounded-[24px] border border-zinc-200 bg-white px-5 py-4 transition hover:bg-zinc-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-zinc-950">{attendance.event.title}</p>
                  <p className="mt-1 text-sm text-zinc-600">{attendance.event.venue}</p>
                </div>
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                    attendance.type === "going"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {attendance.type === "going" ? "Partecipo" : "Mi interessa"}
                </span>
              </a>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="🗓️"
            title="Nessun evento salvato"
            description="Quando segni un appuntamento come “Partecipo” o “Mi interessa” lo ritroverai qui, pronto da aggiungere al calendario o condividere."
            action={{ label: "Esplora gli eventi", href: "/events" }}
          />
        )}
      </section>
    </div>
  );
}
