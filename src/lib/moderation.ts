export const EVENT_REJECTION_CATEGORIES = [
  {
    value: "missing_details",
    label: "Informazioni incomplete",
    description: "Mancano dettagli essenziali come programma, luogo preciso o contatti.",
  },
  {
    value: "quality_issue",
    label: "Descrizione da chiarire",
    description: "Il contenuto è troppo vago, promozionale o poco comprensibile per chi partecipa.",
  },
  {
    value: "wrong_location",
    label: "Luogo o data non verificabili",
    description: "Le informazioni logistiche non coincidono o non sono verificabili.",
  },
  {
    value: "duplicate",
    label: "Evento duplicato",
    description: "L'evento sembra già presente o ripubblica la stessa iniziativa senza differenze utili.",
  },
  {
    value: "policy_violation",
    label: "Contenuto non conforme",
    description: "L'evento non rispetta le linee guida editoriali o di sicurezza della piattaforma.",
  },
  {
    value: "other",
    label: "Altro",
    description: "Serve un chiarimento specifico dal team di moderazione.",
  },
] as const;

export type EventRejectionCategory = (typeof EVENT_REJECTION_CATEGORIES)[number]["value"];

const EVENT_REJECTION_CATEGORY_LABELS = Object.fromEntries(
  EVENT_REJECTION_CATEGORIES.map((category) => [category.value, category.label]),
) as Record<EventRejectionCategory, string>;

export function isEventRejectionCategory(value: string): value is EventRejectionCategory {
  return EVENT_REJECTION_CATEGORIES.some((category) => category.value === value);
}

export function getEventRejectionCategoryLabel(category?: string | null) {
  if (!category || !isEventRejectionCategory(category)) {
    return EVENT_REJECTION_CATEGORY_LABELS.other;
  }

  return EVENT_REJECTION_CATEGORY_LABELS[category];
}
