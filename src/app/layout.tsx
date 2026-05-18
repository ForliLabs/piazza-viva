import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { getLocaleFromCookie } from "@/lib/i18n";
import BackToTop from "@/components/back-to-top";
import BottomNav from "@/components/bottom-nav";
import CitySelector from "@/components/city-selector";
import LanguageSwitcher from "@/components/language-switcher";
import {
  GlobalPerformanceEnhancements,
  HeaderPerformanceWidgets,
} from "@/components/layout-performance";
import SkipNavigation from "@/components/skip-navigation";
import { ToastProvider } from "@/components/toast";
import UserMenu from "@/components/user-menu";
import MobileSearchSheet from "@/components/mobile-search-sheet";
import SearchBar from "@/components/search-bar";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PiazzaViva — Eventi a Forlì",
    template: "%s — PiazzaViva",
  },
  description:
    "PiazzaViva raccoglie eventi, festival e appuntamenti da vivere a Forlì e dintorni. Scopri concerti, mercati, mostre e momenti della tua città.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it"),
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "PiazzaViva",
  },
  alternates: {
    canonical: "/",
    languages: {
      "it-IT": "/",
      "en-US": "/",
    },
  },
};

const navigation = [
  { href: "/events", label: "Eventi" },
  { href: "/feed", label: "Feed" },
  { href: "/demand", label: "Richieste" },
  { href: "/venues", label: "Luoghi" },
  { href: "/calendar", label: "Calendario" },
  { href: "/map", label: "Mappa" },
  { href: "/events/create", label: "Pubblica evento" },
];

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  const cookieStore = await cookies();
  const locale = getLocaleFromCookie(cookieStore.get("pv_locale")?.value);

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#18181b" />
      </head>
      <body className="min-h-full bg-[#fffaf5] text-zinc-950">
        <ToastProvider>
          <GlobalPerformanceEnhancements isAuthenticated={!!user} />
          <SkipNavigation />
          <div className="flex min-h-screen flex-col">
            <header className="border-b border-zinc-200/80 bg-white/90 backdrop-blur" role="banner">
              <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-4 lg:px-8">
                <Link href="/" className="flex items-center gap-3" aria-label="PiazzaViva — Torna alla home">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-950 text-sm font-bold text-white" aria-hidden="true">
                    PV
                  </span>
                  <div>
                    <p className="text-lg font-semibold">PiazzaViva</p>
                    <p className="text-sm text-zinc-500">Gli eventi di Forlì, in tempo reale</p>
                  </div>
                </Link>

                <div className="flex items-center gap-2">
                  <HeaderPerformanceWidgets isAuthenticated={!!user} userRole={user?.role ?? null} />
                  {/* Search: icon button on mobile/tablet, inline bar on xl+ */}
                  <MobileSearchSheet />
                  {/* Compact search — xl+ only; mobile uses MobileSearchSheet above */}
                  <div className="hidden w-56 xl:block 2xl:w-72">
                    <SearchBar />
                  </div>
                  <nav className="hidden items-center gap-2 lg:flex" aria-label="Navigazione principale">
                    <CitySelector />
                    {navigation.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="rounded-full px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950"
                      >
                        {item.label}
                      </Link>
                    ))}
                    <UserMenu
                      user={user ? { name: user.name, email: user.email, role: user.role } : null}
                    />
                  </nav>
                </div>
              </div>
            </header>

            <main id="main-content" className="flex-1 pb-20 lg:pb-0" role="main">
              {children}
            </main>

            <BottomNav isAuthenticated={!!user} userRole={user?.role ?? null} />
            <BackToTop />

            <footer className="border-t border-zinc-200 bg-white" role="contentinfo">
              <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-10 lg:flex-row lg:items-center lg:justify-between lg:px-8">
                <div className="space-y-2">
                  <p className="text-lg font-semibold">PiazzaViva</p>
                  <p className="max-w-2xl text-sm leading-6 text-zinc-600">
                    La bacheca digitale per scoprire mostre, concerti, mercati e momenti da vivere a Forlì.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                  <LanguageSwitcher currentLocale={locale} />
                  <div className="text-sm text-zinc-500">
                    Realizzato per chi vuole sentirsi davvero parte della città.
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
