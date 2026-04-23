import { prisma } from "@/lib/db";
import Link from "next/link";
import AdminEventActions from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const events = await prisma.event.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      _count: {
        select: { tickets: true, attendances: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Tutti gli eventi</h1>
          <p className="mt-1 text-sm text-zinc-600">{events.length} eventi</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50">
              <th className="px-4 py-3 text-left font-semibold text-zinc-700">Evento</th>
              <th className="px-4 py-3 text-left font-semibold text-zinc-700">Stato</th>
              <th className="px-4 py-3 text-left font-semibold text-zinc-700">Sorgente</th>
              <th className="px-4 py-3 text-left font-semibold text-zinc-700">🎟️</th>
              <th className="px-4 py-3 text-left font-semibold text-zinc-700">Data</th>
              <th className="px-4 py-3 text-left font-semibold text-zinc-700">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id} className="border-b border-zinc-100 last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/events/${event.id}`} className="font-semibold text-zinc-950 hover:text-rose-700">
                    {event.title}
                  </Link>
                  <p className="text-xs text-zinc-500">{event.venue} · {event.category}</p>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    event.status === "published"
                      ? "bg-emerald-50 text-emerald-700"
                      : event.status === "draft"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-red-50 text-red-700"
                  }`}>
                    {event.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-zinc-500">{event.source}</td>
                <td className="px-4 py-3 text-zinc-600">{event._count.tickets}</td>
                <td className="px-4 py-3 text-xs text-zinc-500">
                  {new Date(event.startDate).toLocaleDateString("it-IT", {
                    day: "2-digit",
                    month: "short",
                  })}
                </td>
                <td className="px-4 py-3">
                  <AdminEventActions eventId={event.id} status={event.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
