export type PaletteCommand = {
  id: string;
  label: string;
  description: string;
  href: string;
  group: "Scopri" | "Azioni rapide" | "Account" | "Gestione";
  keywords: string[];
  hint?: string;
};

type CommandOptions = {
  isAuthenticated: boolean;
  userRole?: string | null;
};

function commandMatches(command: PaletteCommand, query: string) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return true;

  const haystack = [command.label, command.description, ...command.keywords]
    .join(" ")
    .toLowerCase();

  return haystack.includes(normalizedQuery);
}

export function getPaletteCommands({ isAuthenticated, userRole }: CommandOptions): PaletteCommand[] {
  const commands: PaletteCommand[] = [
    {
      id: "home",
      label: "Apri home",
      description: "Torna alla panoramica principale di PiazzaViva.",
      href: "/",
      group: "Scopri",
      keywords: ["home", "inizio", "landing", "piazzaviva"],
      hint: "G H",
    },
    {
      id: "events",
      label: "Sfoglia eventi",
      description: "Apri l'agenda cittadina con filtri e ricerca.",
      href: "/events",
      group: "Scopri",
      keywords: ["eventi", "agenda", "cerca", "scopri"],
      hint: "G E",
    },
    {
      id: "map",
      label: "Apri mappa",
      description: "Esplora cosa succede vicino a te su mappa interattiva.",
      href: "/map",
      group: "Scopri",
      keywords: ["mappa", "vicino", "quartieri", "pins"],
      hint: "G M",
    },
    {
      id: "calendar",
      label: "Apri calendario",
      description: "Passa alla vista mensile per organizzare la settimana.",
      href: "/calendar",
      group: "Scopri",
      keywords: ["calendario", "mese", "planning"],
      hint: "G C",
    },
    {
      id: "venues",
      label: "Esplora venue",
      description: "Scopri spazi, teatri e luoghi che ospitano eventi.",
      href: "/venues",
      group: "Scopri",
      keywords: ["venue", "luoghi", "spazi", "teatri"],
    },
    {
      id: "create-event",
      label: "Pubblica un evento",
      description: "Apri il flusso di pubblicazione per la community.",
      href: "/events/create",
      group: "Azioni rapide",
      keywords: ["crea", "pubblica", "organizza", "evento"],
      hint: "N E",
    },
    {
      id: "demand",
      label: "Apri demand board",
      description: "Consulta le richieste della community e i segnali di domanda.",
      href: "/demand",
      group: "Azioni rapide",
      keywords: ["demand", "richieste", "community", "board"],
    },
  ];

  if (isAuthenticated) {
    commands.push({
      id: "profile",
      label: "Apri profilo",
      description: "Aggiorna bio, interessi e preferenze personali.",
      href: "/profile",
      group: "Account",
      keywords: ["profilo", "preferenze", "interessi", "account"],
      hint: "G P",
    });

    commands.push({
      id: "feed",
      label: "Apri feed locale",
      description: "Leggi aggiornamenti social, follow e nuovi segnali dalla città.",
      href: "/feed",
      group: "Account",
      keywords: ["feed", "social", "follow", "locale"],
    });
  } else {
    commands.push({
      id: "login",
      label: "Accedi",
      description: "Entra nel tuo account per salvare eventi e preferenze.",
      href: "/auth/login",
      group: "Account",
      keywords: ["accedi", "login", "entra", "account"],
    });

    commands.push({
      id: "register",
      label: "Crea account",
      description: "Registrati per personalizzare suggerimenti e notifiche.",
      href: "/auth/register",
      group: "Account",
      keywords: ["registrati", "signup", "crea account", "profilo"],
    });
  }

  if (userRole === "organizer" || userRole === "admin") {
    commands.push({
      id: "dashboard",
      label: "Apri dashboard organizzatore",
      description: "Controlla eventi, biglietti e insight principali.",
      href: "/dashboard",
      group: "Gestione",
      keywords: ["dashboard", "organizzatore", "analytics", "eventi"],
      hint: "G D",
    });

    commands.push({
      id: "dashboard-analytics",
      label: "Apri analytics",
      description: "Vai al pannello con conversioni, ricavi e andamento eventi.",
      href: "/dashboard/analytics",
      group: "Gestione",
      keywords: ["analytics", "ricavi", "conversioni", "metriche"],
    });
  }

  if (userRole === "admin") {
    commands.push({
      id: "admin",
      label: "Apri pannello admin",
      description: "Gestisci moderazione, utenti e stato operativo della piattaforma.",
      href: "/admin",
      group: "Gestione",
      keywords: ["admin", "moderazione", "utenti", "health"],
      hint: "G A",
    });
  }

  return commands;
}

export function filterPaletteCommands(commands: PaletteCommand[], query: string) {
  if (!query.trim()) {
    return commands;
  }

  return [...commands]
    .filter((command) => commandMatches(command, query))
    .sort((left, right) => {
      const normalized = query.trim().toLowerCase();
      const leftStarts = left.label.toLowerCase().startsWith(normalized) ? 0 : 1;
      const rightStarts = right.label.toLowerCase().startsWith(normalized) ? 0 : 1;
      if (leftStarts !== rightStarts) {
        return leftStarts - rightStarts;
      }
      return left.label.localeCompare(right.label, "it");
    });
}
