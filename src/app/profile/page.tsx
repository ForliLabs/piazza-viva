import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import ProfileForm from "@/components/profile-form";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  const attendances = await prisma.eventAttendance.findMany({
    where: { userId: user.id },
    include: { event: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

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
          {user.role === "admin" ? "Amministratore" : user.role === "organizer" ? "Organizzatore" : "Utente"}
        </div>
      </section>

      <ProfileForm
        initialName={user.name || ""}
        initialBio={user.bio || ""}
        initialInterests={user.interests || ""}
      />

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-zinc-950">I tuoi eventi</h2>
        {attendances.length > 0 ? (
          <div className="space-y-3">
            {attendances.map((a) => (
              <a
                key={a.id}
                href={`/events/${a.event.id}`}
                className="flex items-center justify-between rounded-[24px] border border-zinc-200 bg-white px-5 py-4 transition hover:bg-zinc-50"
              >
                <div>
                  <p className="font-semibold text-zinc-950">{a.event.title}</p>
                  <p className="mt-1 text-sm text-zinc-600">{a.event.venue}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  a.type === "going"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-rose-50 text-rose-700"
                }`}>
                  {a.type === "going" ? "Partecipo" : "Mi interessa"}
                </span>
              </a>
            ))}
          </div>
        ) : (
          <p className="rounded-[24px] border border-dashed border-zinc-300 bg-white px-6 py-8 text-center text-sm text-zinc-600">
            Non hai ancora salvato nessun evento. Esplora gli eventi e clicca &quot;Partecipo&quot; o &quot;Mi interessa&quot;!
          </p>
        )}
      </section>
    </div>
  );
}
