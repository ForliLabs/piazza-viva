export default function SkipNavigation() {
  return (
    <a
      href="#main-content"
      className="fixed left-2 top-2 z-[100] -translate-y-full rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition-transform focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
    >
      Vai al contenuto principale
    </a>
  );
}
