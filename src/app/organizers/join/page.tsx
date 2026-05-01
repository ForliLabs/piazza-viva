import Link from "next/link";

export const metadata = {
  title: "Diventa Organizzatore",
  description: "Pubblica i tuoi eventi su PiazzaViva — la piattaforma per gli eventi di Forlì.",
};

const benefits = [
  { icon: "📣", title: "Promozione Gratuita", description: "Il tuo evento visibile a migliaia di forlivesi. Mappa, calendario, notifiche automatiche." },
  { icon: "🎫", title: "Biglietteria Integrata", description: "Vendi biglietti online con Stripe. QR code, check-in, posti riservati. Commissioni dal 2%." },
  { icon: "📊", title: "Analytics in Tempo Reale", description: "Visualizzazioni, funnel di conversione, attribution. Sai esattamente da dove arrivano i partecipanti." },
  { icon: "🏛️", title: "Venue Intelligence", description: "Collega il tuo evento ai luoghi di Forlì. Capacità, accessibilità, storico eventi." },
  { icon: "✓", title: "Badge Verificato", description: "Verifica il tuo profilo e ottieni il badge di organizzatore certificato." },
  { icon: "📅", title: "Calendar Sync", description: "I partecipanti aggiungono i tuoi eventi a Google Calendar, Outlook e Apple Calendar." },
];

const templates = [
  { emoji: "🎵", name: "Concerto", desc: "Musica dal vivo, DJ set, festival" },
  { emoji: "🍝", name: "Sagra", desc: "Feste popolari, cibo, tradizioni" },
  { emoji: "🎓", name: "Evento Universitario", desc: "Conferenze, hackathon, feste" },
  { emoji: "🎨", name: "Mostra", desc: "Arte, fotografia, esposizioni" },
  { emoji: "⚽", name: "Sport", desc: "Tornei, partite, attività" },
];

const testimonials = [
  { name: "Marco R.", role: "Associazione Culturale", text: "Da quando usiamo PiazzaViva, i nostri eventi hanno il 40% in più di partecipanti." },
  { name: "Giulia T.", role: "Club Universitario", text: "Organizzare eventi per gli studenti non è mai stato così facile." },
  { name: "Paolo M.", role: "Pro Loco Forlì", text: "Finalmente una piattaforma pensata per le città come la nostra." },
];

export default function OrganizerJoinPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12 lg:px-8">
      {/* Hero */}
      <section className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
          I tuoi eventi, nella piazza giusta
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-zinc-600">
          PiazzaViva è la piattaforma per chi organizza eventi a Forlì.
          Pubblica, promuovi e vendi biglietti — tutto in un posto.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/auth/register?role=organizer" className="rounded-full bg-zinc-950 px-8 py-3.5 text-base font-semibold text-white shadow-lg hover:bg-zinc-800">
            Inizia gratis →
          </Link>
          <Link href="#benefits" className="rounded-full border border-zinc-300 px-8 py-3.5 text-base font-semibold text-zinc-700 hover:bg-zinc-50">
            Scopri i vantaggi
          </Link>
        </div>
        <p className="mt-4 text-sm text-zinc-500">Registrazione gratuita · Primo evento in 10 minuti · Nessuna carta richiesta</p>
      </section>

      {/* Benefits */}
      <section id="benefits" className="mt-20">
        <h2 className="text-center text-2xl font-bold text-zinc-950">Tutto ciò che serve per i tuoi eventi</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((b) => (
            <div key={b.title} className="rounded-2xl border border-zinc-200 bg-white p-6">
              <div className="text-3xl">{b.icon}</div>
              <h3 className="mt-3 font-semibold text-zinc-950">{b.title}</h3>
              <p className="mt-2 text-sm text-zinc-600">{b.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Templates */}
      <section className="mt-20">
        <h2 className="text-center text-2xl font-bold text-zinc-950">Template pronti all&apos;uso</h2>
        <p className="mt-2 text-center text-sm text-zinc-600">Scegli un template e pubblica il tuo primo evento in pochi minuti</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          {templates.map((t) => (
            <div key={t.name} className="rounded-2xl border border-zinc-200 bg-white px-6 py-4 text-center">
              <div className="text-3xl">{t.emoji}</div>
              <p className="mt-2 font-semibold text-zinc-950">{t.name}</p>
              <p className="text-xs text-zinc-500">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Social Proof */}
      <section className="mt-20">
        <h2 className="text-center text-2xl font-bold text-zinc-950">Cosa dicono gli organizzatori</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-2xl border border-zinc-200 bg-white p-6">
              <p className="text-sm text-zinc-700 italic">&ldquo;{t.text}&rdquo;</p>
              <div className="mt-4">
                <p className="text-sm font-semibold text-zinc-950">{t.name}</p>
                <p className="text-xs text-zinc-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mt-20">
        <h2 className="text-center text-2xl font-bold text-zinc-950">Come funziona</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {[
            { step: "1", title: "Registrati", desc: "Crea il tuo account organizzatore. È gratis e richiede 30 secondi." },
            { step: "2", title: "Pubblica", desc: "Usa un template o crea da zero. Aggiungi luogo, data, prezzo e immagine." },
            { step: "3", title: "Condividi", desc: "Condividi su WhatsApp, social e embed sul tuo sito." },
          ].map((s) => (
            <div key={s.step} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-950 text-lg font-bold text-white">{s.step}</div>
              <h3 className="mt-4 font-semibold text-zinc-950">{s.title}</h3>
              <p className="mt-2 text-sm text-zinc-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Post-publish checklist */}
      <section className="mt-20 rounded-3xl border border-zinc-200 bg-white p-8 sm:p-12">
        <h2 className="text-2xl font-bold text-zinc-950">Dopo la pubblicazione</h2>
        <p className="mt-2 text-sm text-zinc-600">Segui questa checklist per massimizzare la visibilità del tuo evento</p>
        <div className="mt-6 space-y-4">
          {[
            { icon: "📱", text: "Condividi su WhatsApp — copia il link e invialo ai tuoi contatti" },
            { icon: "🏛️", text: "Collega un venue — associa il tuo evento a un luogo di Forlì" },
            { icon: "💳", text: "Configura Stripe Connect — per vendere biglietti online" },
            { icon: "✓", text: "Richiedi la verifica — ottieni il badge e più visibilità" },
            { icon: "📊", text: "Controlla gli analytics — monitora visualizzazioni e conversioni" },
          ].map((item) => (
            <div key={item.text} className="flex items-start gap-3 rounded-xl bg-zinc-50 p-4">
              <span className="text-xl">{item.icon}</span>
              <p className="text-sm text-zinc-700">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-20 rounded-3xl bg-zinc-950 p-12 text-center text-white">
        <h2 className="text-3xl font-bold">Pronto a organizzare?</h2>
        <p className="mt-3 text-zinc-400">Unisciti agli organizzatori che usano PiazzaViva per i loro eventi a Forlì.</p>
        <Link href="/auth/register?role=organizer" className="mt-8 inline-block rounded-full bg-white px-8 py-3.5 text-base font-semibold text-zinc-950 hover:bg-zinc-100">
          Crea il tuo account organizzatore
        </Link>
      </section>
    </div>
  );
}
