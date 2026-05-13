import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminNav from "@/components/admin-nav";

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
] as const;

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
    <div className="min-h-screen bg-zinc-50 lg:flex">
      <AdminNav items={[...adminNav]} />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-6 py-8 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
