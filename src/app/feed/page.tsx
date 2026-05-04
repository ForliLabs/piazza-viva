import { redirect } from "next/navigation";
import Link from "next/link";

import FollowButton from "@/components/follow-button";
import { getCurrentUser } from "@/lib/auth";
import { getSocialFeed, getSuggestedFollows } from "@/lib/social";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const [feed, suggestions] = await Promise.all([
    getSocialFeed(user.id),
    getSuggestedFollows(user.id),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 lg:px-8 lg:py-14">
      <section className="rounded-[36px] bg-white px-8 py-10 shadow-sm ring-1 ring-zinc-200 lg:px-12">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-700">Hyperlocal social fabric</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">Il feed della tua città</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-zinc-600">
          Segui persone, venue e organizzatori per vedere prima di tutti cosa si muove a Forlì.
        </p>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-4">
          {feed.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-zinc-300 bg-white px-8 py-12 text-center">
              <p className="text-zinc-600">Il tuo feed è ancora vuoto. Inizia a seguire il tuo network locale.</p>
            </div>
          ) : (
            feed.map((item) => (
              <Link key={item.id} href={item.href} className="block rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">{item.kind.replaceAll("_", " ")}</p>
                <h2 className="mt-2 text-xl font-semibold text-zinc-950">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-zinc-600">{item.body}</p>
                <p className="mt-4 text-xs text-zinc-400">{new Date(item.timestamp).toLocaleString("it-IT")}</p>
              </Link>
            ))
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">Persone da seguire</h2>
            <div className="mt-4 space-y-3">
              {suggestions.users.map((userSuggestion) => (
                <div key={userSuggestion.id} className="flex items-center justify-between gap-4 rounded-2xl bg-zinc-50 px-4 py-3">
                  <div>
                    <p className="font-semibold text-zinc-950">{userSuggestion.name}</p>
                    <p className="text-sm text-zinc-600">{userSuggestion.subtitle}</p>
                  </div>
                  <FollowButton targetType="user" targetId={userSuggestion.id} initialFollowing={userSuggestion.following} compact />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">Organizzatori con slancio</h2>
            <div className="mt-4 space-y-3">
              {suggestions.organizers.map((organizer) => (
                <div key={organizer.id} className="flex items-center justify-between gap-4 rounded-2xl bg-zinc-50 px-4 py-3">
                  <div>
                    <p className="font-semibold text-zinc-950">{organizer.name}</p>
                    <p className="text-sm text-zinc-600">{organizer.subtitle}</p>
                  </div>
                  <FollowButton targetType="organizer" targetId={organizer.id} initialFollowing={organizer.following} compact />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">Venue che accendono la città</h2>
            <div className="mt-4 space-y-3">
              {suggestions.venues.map((venue) => (
                <div key={venue.id} className="flex items-center justify-between gap-4 rounded-2xl bg-zinc-50 px-4 py-3">
                  <div>
                    <p className="font-semibold text-zinc-950">{venue.name}</p>
                    <p className="text-sm text-zinc-600">{venue.subtitle}</p>
                  </div>
                  <FollowButton targetType="venue" targetId={venue.id} initialFollowing={venue.following} compact />
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
