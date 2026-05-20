"use client";

import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/toast";
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_FREQUENCIES,
  getDefaultNotificationPreference,
  type NotificationPreferenceCategory,
  type NotificationPreferenceChannel,
} from "@/notification-preferences";

type PreferenceRecord = {
  id?: string;
  channel: NotificationPreferenceChannel;
  category: NotificationPreferenceCategory;
  enabled: boolean;
  frequency: string;
};

type NotificationPreferencesPanelProps = {
  initialPreferences: PreferenceRecord[];
  initialPushSubscribed: boolean;
};

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function preferenceKey(channel: NotificationPreferenceChannel, category: NotificationPreferenceCategory) {
  return `${channel}:${category}`;
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

export default function NotificationPreferencesPanel({
  initialPreferences,
  initialPushSubscribed,
}: NotificationPreferencesPanelProps) {
  const toast = useToast();
  const [preferences, setPreferences] = useState<Record<string, PreferenceRecord>>(() => {
    const nextState = {} as Record<string, PreferenceRecord>;

    for (const category of NOTIFICATION_CATEGORIES) {
      for (const channel of NOTIFICATION_CHANNELS) {
        const fallback = getDefaultNotificationPreference(channel.value, category.value);
        nextState[preferenceKey(channel.value, category.value)] = {
          channel: channel.value,
          category: category.value,
          enabled: fallback.enabled,
          frequency: fallback.frequency,
        };
      }
    }

    for (const preference of initialPreferences) {
      nextState[preferenceKey(preference.channel, preference.category)] = preference;
    }

    return nextState;
  });
  const [pendingKeys, setPendingKeys] = useState<string[]>([]);
  const [pushSubscribed, setPushSubscribed] = useState(initialPushSubscribed);
  const [pushLoading, setPushLoading] = useState(false);
  const [pushPermission, setPushPermission] = useState<NotificationPermission>("default");

  const browserPushAvailable = useMemo(
    () =>
      typeof window !== "undefined" &&
      "Notification" in window &&
      "serviceWorker" in navigator &&
      "PushManager" in window,
    [],
  );

  useEffect(() => {
    if (!browserPushAvailable) {
      return;
    }

    setPushPermission(Notification.permission);
    void navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => {
        setPushSubscribed(Boolean(subscription) || initialPushSubscribed);
      })
      .catch(() => {
        setPushSubscribed(initialPushSubscribed);
      });
  }, [browserPushAvailable, initialPushSubscribed]);

  function setPending(key: string, active: boolean) {
    setPendingKeys((current) =>
      active ? [...current, key] : current.filter((value) => value !== key),
    );
  }

  async function savePreference(nextPreference: PreferenceRecord) {
    const key = preferenceKey(nextPreference.channel, nextPreference.category);
    setPending(key, true);

    try {
      const response = await fetch("/api/notifications/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextPreference),
      });
      const payload = (await response.json()) as {
        error?: string;
        preference?: PreferenceRecord;
      };

      if (!response.ok || !payload.preference) {
        throw new Error(payload.error || "Impossibile aggiornare la preferenza.");
      }

      setPreferences((current) => ({
        ...current,
        [key]: payload.preference!,
      }));
      toast.success("Preferenza notifiche aggiornata.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Impossibile aggiornare la preferenza.",
      );
    } finally {
      setPending(key, false);
    }
  }

  async function handlePushSubscriptionToggle() {
    if (pushLoading) {
      return;
    }
    if (!browserPushAvailable) {
      toast.info("Questo browser non supporta le notifiche push.");
      return;
    }
    if (!vapidPublicKey) {
      toast.info("Le notifiche push browser saranno disponibili quando la chiave pubblica sarà configurata.");
      return;
    }

    setPushLoading(true);

    try {
      const registration = await navigator.serviceWorker.ready;

      if (pushSubscribed) {
        const subscription = await registration.pushManager.getSubscription();
        await subscription?.unsubscribe();
        const response = await fetch("/api/notifications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "unsubscribe" }),
        });
        const payload = (await response.json()) as { error?: string };
        if (!response.ok) {
          throw new Error(payload.error || "Impossibile disattivare le notifiche push.");
        }
        setPushSubscribed(false);
        toast.success("Notifiche push browser disattivate.");
        return;
      }

      const permission = Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();
      setPushPermission(permission);

      if (permission !== "granted") {
        throw new Error("Consenti le notifiche dal browser per attivare il canale push.");
      }

      const subscription =
        (await registration.pushManager.getSubscription()) ||
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        }));

      const payload = subscription.toJSON();
      if (!payload.endpoint || !payload.keys?.p256dh || !payload.keys?.auth) {
        throw new Error("Il browser non ha restituito una sottoscrizione push valida.");
      }

      const response = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "subscribe",
          subscription: {
            endpoint: payload.endpoint,
            keys: {
              p256dh: payload.keys.p256dh,
              auth: payload.keys.auth,
            },
          },
        }),
      });
      const subscribePayload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(subscribePayload.error || "Impossibile attivare le notifiche push.");
      }

      setPushSubscribed(true);
      toast.success("Notifiche push browser attivate.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Impossibile aggiornare il canale push.",
      );
    } finally {
      setPushLoading(false);
    }
  }

  return (
    <section id="notifications" className="space-y-6 rounded-[32px] border border-zinc-200 bg-white p-8 shadow-sm scroll-mt-24">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-zinc-950">Preferenze notifiche</h2>
        <p className="text-sm leading-6 text-zinc-600">
          Scegli canali e frequenza per ogni tipo di aggiornamento: dalla conferma del biglietto ai promemoria prima dell&apos;evento.
        </p>
      </div>

      <div className="rounded-[24px] border border-zinc-200 bg-zinc-50 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-zinc-950">Browser push</p>
            <p className="mt-1 text-sm text-zinc-600">
              {browserPushAvailable
                ? pushSubscribed
                  ? "Questo browser è collegato alle notifiche push di PiazzaViva."
                  : vapidPublicKey
                    ? "Attiva i permessi del browser per ricevere promemoria e aggiornamenti urgenti anche fuori dal sito."
                    : "Il canale push è pronto nel prodotto, ma manca ancora la chiave pubblica per completare la sottoscrizione browser."
                : "Questo dispositivo non espone le API push necessarie: puoi comunque usare email e notifiche in app."}
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              Permesso browser: {pushPermission === "granted" ? "consentito" : pushPermission === "denied" ? "negato" : "da richiedere"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handlePushSubscriptionToggle()}
            disabled={pushLoading || !browserPushAvailable || !vapidPublicKey}
            className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-60"
          >
            {pushLoading ? "Aggiornamento..." : pushSubscribed ? "Disattiva browser push" : "Attiva browser push"}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {NOTIFICATION_CATEGORIES.map((category) => (
          <article key={category.value} className="rounded-[24px] border border-zinc-200 p-5">
            <div>
              <h3 className="text-lg font-semibold text-zinc-950">{category.label}</h3>
              <p className="mt-1 text-sm text-zinc-600">{category.description}</p>
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-3">
              {NOTIFICATION_CHANNELS.map((channel) => {
                const key = preferenceKey(channel.value, category.value);
                const preference = preferences[key];
                const pending = pendingKeys.includes(key);

                return (
                  <div key={key} className="rounded-[24px] border border-zinc-200 bg-zinc-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-zinc-950">{channel.label}</p>
                        <p className="mt-1 text-xs leading-5 text-zinc-500">{channel.description}</p>
                      </div>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() =>
                          void savePreference({
                            ...preference,
                            enabled: !preference.enabled,
                          })
                        }
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          preference.enabled
                            ? "bg-zinc-950 text-white"
                            : "border border-zinc-300 bg-white text-zinc-700"
                        } disabled:opacity-60`}
                      >
                        {pending ? "..." : preference.enabled ? "Attivo" : "Off"}
                      </button>
                    </div>

                    <label className="mt-4 block text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
                      Frequenza
                      <select
                        value={preference.frequency}
                        disabled={!preference.enabled || pending}
                        onChange={(event) =>
                          void savePreference({
                            ...preference,
                            frequency: event.target.value,
                          })
                        }
                        className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-rose-400 disabled:bg-zinc-100"
                      >
                        {NOTIFICATION_FREQUENCIES.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
