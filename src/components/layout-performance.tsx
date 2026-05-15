"use client";

import dynamic from "next/dynamic";

const CommandPalette = dynamic(() => import("@/components/command-palette"), {
  ssr: false,
  loading: () => (
    <button
      type="button"
      className="hidden rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-500 md:inline-flex"
      disabled
    >
      Cerca eventi…
    </button>
  ),
});

const NotificationBell = dynamic(() => import("@/components/notification-bell"), {
  ssr: false,
  loading: () => <span className="inline-block h-10 w-10 rounded-full border border-zinc-200 bg-zinc-50" aria-hidden="true" />,
});

const FirstRunAssistant = dynamic(() => import("@/components/first-run-assistant"), { ssr: false });
const OfflineIndicator = dynamic(() => import("@/components/offline-indicator"), { ssr: false });
const ServiceWorkerRegistration = dynamic(() => import("@/components/sw-register"), { ssr: false });

export function HeaderPerformanceWidgets({
  isAuthenticated,
  userRole,
}: {
  isAuthenticated: boolean;
  userRole?: string | null;
}) {
  return (
    <>
      <CommandPalette isAuthenticated={isAuthenticated} userRole={userRole} />
      <NotificationBell />
    </>
  );
}

export function GlobalPerformanceEnhancements({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  return (
    <>
      <ServiceWorkerRegistration />
      <OfflineIndicator />
      <FirstRunAssistant isAuthenticated={isAuthenticated} />
    </>
  );
}
