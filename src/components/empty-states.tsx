// Empty state components for list views

import Link from "next/link";

type EmptyStateProps = {
  icon?: string;
  title: string;
  description: string;
  action?: { label: string; href: string };
};

export function EmptyState({ icon = "📭", title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl">{icon}</div>
      <h3 className="mt-4 text-lg font-semibold text-zinc-950">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-zinc-600">{description}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-6 rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function NoEventsState() {
  return (
    <EmptyState
      icon="🎪"
      title="Nessun evento trovato"
      description="Non ci sono eventi che corrispondono ai tuoi filtri. Prova a cambiare categoria o data."
      action={{ label: "Vedi tutti gli eventi", href: "/events" }}
    />
  );
}

export function NoSearchResultsState({ query }: { query: string }) {
  return (
    <EmptyState
      icon="🔍"
      title="Nessun risultato"
      description={`Non abbiamo trovato eventi per "${query}". Prova con termini diversi.`}
      action={{ label: "Sfoglia tutti gli eventi", href: "/events" }}
    />
  );
}

export function NoTicketsState() {
  return (
    <EmptyState
      icon="🎫"
      title="Nessun biglietto"
      description="Non hai ancora acquistato biglietti. Scopri gli eventi disponibili!"
      action={{ label: "Scopri gli eventi", href: "/events" }}
    />
  );
}

export function NoNotificationsState() {
  return (
    <EmptyState
      icon="🔔"
      title="Nessuna notifica"
      description="Sei al passo! Non ci sono nuove notifiche per te."
    />
  );
}

export function NoCommentsState() {
  return (
    <EmptyState
      icon="💬"
      title="Nessun commento"
      description="Sii il primo a commentare questo evento!"
    />
  );
}

export function NoAttendeesState() {
  return (
    <EmptyState
      icon="👥"
      title="Nessun partecipante"
      description="Nessuno ha ancora confermato la partecipazione."
    />
  );
}

export function NoDashboardEventsState() {
  return (
    <EmptyState
      icon="📋"
      title="Nessun evento creato"
      description="Inizia pubblicando il tuo primo evento su PiazzaViva!"
      action={{ label: "Crea un evento", href: "/events/create" }}
    />
  );
}
