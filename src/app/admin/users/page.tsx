import { prisma } from "@/lib/db";
import AdminUserActions from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          attendances: true,
          tickets: true,
          organizedEvents: true,
        },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Gestione utenti</h1>
        <p className="mt-1 text-sm text-zinc-600">{users.length} utenti registrati</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50">
              <th className="px-6 py-3 text-left font-semibold text-zinc-700">Utente</th>
              <th className="px-6 py-3 text-left font-semibold text-zinc-700">Ruolo</th>
              <th className="px-6 py-3 text-left font-semibold text-zinc-700">Eventi</th>
              <th className="px-6 py-3 text-left font-semibold text-zinc-700">Biglietti</th>
              <th className="px-6 py-3 text-left font-semibold text-zinc-700">Registrato</th>
              <th className="px-6 py-3 text-left font-semibold text-zinc-700">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-zinc-100 last:border-0">
                <td className="px-6 py-4">
                  <p className="font-semibold text-zinc-950">{user.name || "—"}</p>
                  <p className="text-xs text-zinc-500">{user.email}</p>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      user.role === "admin"
                        ? "bg-purple-50 text-purple-700"
                        : user.role === "organizer"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-zinc-600">{user._count.organizedEvents}</td>
                <td className="px-6 py-4 text-zinc-600">{user._count.tickets}</td>
                <td className="px-6 py-4 text-zinc-500 text-xs">
                  {new Date(user.createdAt).toLocaleDateString("it-IT")}
                </td>
                <td className="px-6 py-4">
                  <AdminUserActions userId={user.id} currentRole={user.role} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
