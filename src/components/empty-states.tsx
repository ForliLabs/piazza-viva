import Link from "next/link";

type EmptyStateProps = {
  icon?: string;
  title: string;
  description: string;
  action?: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
};

export function EmptyState({
  icon = "📭",
  title,
  description,
  action,
  secondaryAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-[32px] border border-dashed border-zinc-300 bg-white px-8 py-14 text-center shadow-sm">
      <div className="text-5xl" aria-hidden="true">
        {icon}
      </div>
      <h3 className="mt-4 text-2xl font-semibold tracking-tight text-zinc-950">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-600">{description}</p>
      {(action || secondaryAction) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {action ? (
            <Link
              href={action.href}
              className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              {action.label}
            </Link>
          ) : null}
          {secondaryAction ? (
            <Link
              href={secondaryAction.href}
              className="rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
            >
              {secondaryAction.label}
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function NoEventsState() {
  return (
    <EmptyState
      icon="🎪"
      title="Nessun evento trovato"
      description="Non ci sono eventi che corrispondono ai tuoi filtri. Prova a cambiare categoria, data o città per scoprire nuove proposte."
      action={{ label: "Vedi tutti gli eventi", href: "/events" }}
      secondaryAction={{ label: "Apri la mappa", href: "/map" }}
    />
  );
}

export function NoSearchResultsState({ query }: { query: string }) {
  return (
    <EmptyState
      icon="🔍"
      title="Nessun risultato"
      description={`Non abbiamo trovato eventi per “${query}”. Prova con un artista, un luogo o una categoria diversa.`}
      action={{ label: "Sfoglia tutti gli eventi", href: "/events" }}
      secondaryAction={{ label: "Apri il calendario", href: "/calendar" }}
    />
  );
}

export function NoTicketsState() {
  return (
    <EmptyState
      icon="🎫"
      title="Nessun biglietto"
      description="Non hai ancora prenotato nessun evento. Esplora la città e scegli il prossimo appuntamento da vivere."
      action={{ label: "Scopri gli eventi", href: "/events" }}
    />
  );
}

export function NoNotificationsState() {
  return (
    <EmptyState
      icon="🔔"
      title="Nessuna notifica"
      description="Sei al passo: quando arriveranno nuovi aggiornamenti li troverai qui."
    />
  );
}

export function NoCommentsState() {
  return (
    <EmptyState
      icon="💬"
      title="Nessun commento"
      description="Apri la conversazione: racconta cosa ti aspetti dall'evento o chiedi informazioni agli altri partecipanti."
    />
  );
}

export function NoAttendeesState() {
  return (
    <EmptyState
      icon="👥"
      title="Ancora nessuna presenza visibile"
      description="Sii il primo a confermare la partecipazione e fai sapere alla community che ci sarai."
    />
  );
}

export function NoDashboardEventsState({ isOrganizer }: { isOrganizer: boolean }) {
  return (
    <EmptyState
      icon={isOrganizer ? "📋" : "⭐"}
      title={isOrganizer ? "Nessun evento creato" : "Nessun evento salvato"}
      description={
        isOrganizer
          ? "Inizia pubblicando il tuo primo evento su PiazzaViva e monitora risposte, biglietti e partecipazioni."
          : "Non hai ancora salvato nessun evento. Segna un appuntamento come “Partecipo” o “Mi interessa” per ritrovarlo qui."
      }
      action={{ label: isOrganizer ? "Crea un evento" : "Esplora gli eventi", href: isOrganizer ? "/events/create" : "/events" }}
    />
  );
}

export function NoFeedState() {
  return (
    <EmptyState
      icon="✨"
      title="Il tuo feed è ancora vuoto"
      description="Segui persone, venue e organizzatori per ricevere aggiornamenti locali, nuove uscite e segnali utili dalla città."
      action={{ label: "Esplora gli eventi", href: "/events" }}
      secondaryAction={{ label: "Apri il profilo", href: "/profile" }}
    />
  );
}
