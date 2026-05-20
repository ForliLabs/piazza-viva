export type NotificationPreferenceChannel = "email" | "push" | "in_app";
export type NotificationPreferenceCategory =
  | "events"
  | "tickets"
  | "social"
  | "digest"
  | "reminders";

export const NOTIFICATION_CHANNELS: Array<{
  value: NotificationPreferenceChannel;
  label: string;
  description: string;
}> = [
  {
    value: "in_app",
    label: "In app",
    description: "Messaggi nel campanello notifiche e nella tua esperienza PiazzaViva.",
  },
  {
    value: "email",
    label: "Email",
    description: "Riepiloghi e conferme da consultare anche fuori dalla piattaforma.",
  },
  {
    value: "push",
    label: "Push",
    description: "Avvisi rapidi sul browser quando il dispositivo è pronto a riceverli.",
  },
];

export const NOTIFICATION_CATEGORIES: Array<{
  value: NotificationPreferenceCategory;
  label: string;
  description: string;
}> = [
  {
    value: "events",
    label: "Eventi e aggiornamenti",
    description: "Nuove proposte, cambi programma e appuntamenti quasi sold out.",
  },
  {
    value: "tickets",
    label: "Biglietti",
    description: "Conferme d'acquisto, check-in e variazioni importanti sul tuo accesso.",
  },
  {
    value: "social",
    label: "Commenti e community",
    description: "Risposte, interazioni e segnali sociali legati agli eventi che segui.",
  },
  {
    value: "digest",
    label: "Digest settimanale",
    description: "Un riepilogo più tranquillo con il meglio che sta arrivando in città.",
  },
  {
    value: "reminders",
    label: "Promemoria",
    description: "Promemoria di partecipazione e notifiche utili poco prima dell'evento.",
  },
];

export const NOTIFICATION_FREQUENCIES = [
  { value: "instant", label: "Subito" },
  { value: "daily", label: "Giornaliera" },
  { value: "weekly", label: "Settimanale" },
] as const;

const DEFAULT_NOTIFICATION_PREFERENCES: Array<{
  channel: NotificationPreferenceChannel;
  category: NotificationPreferenceCategory;
  enabled: boolean;
  frequency: string;
}> = [
  { channel: "email", category: "tickets", enabled: true, frequency: "instant" },
  { channel: "email", category: "digest", enabled: true, frequency: "weekly" },
  { channel: "email", category: "reminders", enabled: true, frequency: "instant" },
  { channel: "in_app", category: "events", enabled: true, frequency: "instant" },
  { channel: "in_app", category: "tickets", enabled: true, frequency: "instant" },
  { channel: "in_app", category: "social", enabled: true, frequency: "instant" },
  { channel: "in_app", category: "reminders", enabled: true, frequency: "instant" },
  { channel: "push", category: "reminders", enabled: true, frequency: "instant" },
  { channel: "push", category: "tickets", enabled: true, frequency: "instant" },
];

export function getDefaultNotificationPreference(
  channel: NotificationPreferenceChannel,
  category: NotificationPreferenceCategory,
) {
  return (
    DEFAULT_NOTIFICATION_PREFERENCES.find(
      (preference) => preference.channel === channel && preference.category === category,
    ) || {
      channel,
      category,
      enabled: false,
      frequency: category === "digest" ? "weekly" : "instant",
    }
  );
}
