import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const adminNav = [
  { href: "/admin", label: "Panoramica", icon: "📊" },
  { href: "/admin/users", label: "Utenti", icon: "👥" },
  { href: "/admin/events", label: "Eventi", icon: "📅" },
  { href: "/admin/queue", label: "Coda moderazione", icon: "📋" },
  { href: "/admin/sources", label: "Sorgenti scraper", icon: "🔗" },
  { href: "/admin/health", label: "System Health", icon: "🩺" },
  { href: "/admin/verifications", label: "Verifiche", icon: "✓" },
  { href: "/admin/analytics", label: "Analytics", icon: "📈" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <aside className="hidden w-64 flex-shrink-0 border-r border-zinc-200 bg-white lg:block">
        <div className="flex h-full flex-col">
          <div className="border-b border-zinc-200 px-6 py-4">
            <Link href="/admin" className="text-lg font-bold text-zinc-950">
              🛡️ Admin
            </Link>
            <p className="text-xs text-zinc-500">PiazzaViva</p>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            {adminNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="border-t border-zinc-200 px-6 py-4">
            <Link href="/dashboard" className="text-sm text-zinc-500 hover:text-zinc-700">
              ← Torna alla dashboard
            </Link>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-6 py-8 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
