import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import DashboardNav from "@/components/dashboard-nav";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const organizerItems = [
  { href: "/dashboard", label: "Panoramica", icon: "🏠" },
  { href: "/dashboard/events", label: "Eventi", icon: "📅" },
  { href: "/dashboard/analytics", label: "Analytics", icon: "📈" },
  { href: "/events/create", label: "Nuovo evento", icon: "✨" },
  { href: "/profile", label: "Profilo", icon: "👤" },
] as const;

const attendeeItems = [
  { href: "/dashboard", label: "Panoramica", icon: "🏠" },
  { href: "/events", label: "Eventi", icon: "📅" },
  { href: "/calendar", label: "Calendario", icon: "🗓️" },
  { href: "/profile", label: "Profilo", icon: "👤" },
] as const;

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  const isOrganizer = user.role === "organizer" || user.role === "admin";

  return (
    <div className="min-h-screen bg-zinc-50 lg:flex">
      <DashboardNav
        title={isOrganizer ? "🎟️ Dashboard organizzatore" : "✨ La tua dashboard"}
        subtitle={isOrganizer ? "Eventi, biglietti e performance" : "I tuoi eventi salvati e le prossime mosse"}
        items={[...(isOrganizer ? organizerItems : attendeeItems)]}
      />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
