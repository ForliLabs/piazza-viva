"use client";

import { CalendarDays, CircleAlert, Repeat2, Sparkles } from "lucide-react";
import { useMemo } from "react";

import {
  buildRecurrenceRule,
  describeRecurrenceRule,
  generateSeriesDatesFromRule,
  getRecurrencePreset,
  isSupportedRecurrenceRule,
  parseFlexibleRecurrenceRule,
  type RecurrencePreset,
} from "@/lib/recurrence";

export type RecurrenceFormState = {
  enabled: boolean;
  seriesName: string;
  mode: RecurrencePreset;
  count: string;
  customRule: string;
};

const presetOptions: Array<{ value: Exclude<RecurrencePreset, "custom">; label: string; description: string }> = [
  {
    value: "weekly",
    label: "Ogni settimana",
    description: "Perfetto per rassegne, mercati o lezioni ricorrenti.",
  },
  {
    value: "biweekly",
    label: "Ogni due settimane",
    description: "Per appuntamenti quindicinali già consolidati.",
  },
  {
    value: "monthly",
    label: "Ogni mese",
    description: "Utile per format editoriali o cicli mensili.",
  },
];

export function createRecurrenceState(initial?: {
  seriesName?: string | null;
  recurrenceRule?: string | null;
}): RecurrenceFormState {
  const recurrenceRule = initial?.recurrenceRule?.trim() || "";
  const parsed = parseFlexibleRecurrenceRule(recurrenceRule);
  const preset = recurrenceRule ? getRecurrencePreset(recurrenceRule) : "weekly";

  return {
    enabled: Boolean(recurrenceRule),
    seriesName: initial?.seriesName || "",
    mode: preset,
    count: parsed ? String(parsed.count) : "4",
    customRule: preset === "custom" ? recurrenceRule : "",
  };
}

export function buildRecurrencePayload(state: RecurrenceFormState) {
  if (!state.enabled) {
    return null;
  }

  const seriesName = state.seriesName.trim();
  const count = Number(state.count || "0");
  const recurrenceRule =
    state.mode === "custom"
      ? state.customRule.trim()
      : Number.isFinite(count) && count > 0
        ? buildRecurrenceRule(state.mode, count)
        : "";

  return seriesName && recurrenceRule
    ? {
        seriesName,
        recurrenceRule,
      }
    : null;
}

export function validateRecurrenceState(state: RecurrenceFormState) {
  if (!state.enabled) {
    return null;
  }

  if (state.seriesName.trim().length < 3) {
    return "Assegna un nome alla serie per riconoscere tutte le date correlate.";
  }

  if (state.mode === "custom") {
    if (!isSupportedRecurrenceRule(state.customRule.trim())) {
      return "La regola personalizzata deve usare FREQ=DAILY|WEEKLY|MONTHLY con INTERVAL e/o COUNT opzionali.";
    }
    return null;
  }

  const count = Number(state.count || "0");
  if (!Number.isFinite(count) || count < 2 || count > 52) {
    return "Scegli tra 2 e 52 date per la serie.";
  }

  return null;
}

type RecurrenceSettingsProps = {
  value: RecurrenceFormState;
  onChange: <Key extends keyof RecurrenceFormState>(key: Key, nextValue: RecurrenceFormState[Key]) => void;
  startDate: string;
  endDate: string;
  helperText?: string;
  toggleDisabled?: boolean;
};

export default function RecurrenceSettings({
  value,
  onChange,
  startDate,
  endDate,
  helperText,
  toggleDisabled = false,
}: RecurrenceSettingsProps) {
  const error = validateRecurrenceState(value);
  const payload = buildRecurrencePayload(value);

  const previewDates = useMemo(() => {
    if (!value.enabled || !payload || !startDate || error) {
      return [];
    }

    try {
      return generateSeriesDatesFromRule(
        new Date(startDate),
        endDate ? new Date(endDate) : null,
        payload.recurrenceRule,
      );
    } catch {
      return [];
    }
  }, [endDate, error, payload, startDate, value.enabled]);

  return (
    <section className="space-y-4 rounded-[28px] border border-zinc-200 bg-zinc-50 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-600">
            <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
            Serie ricorrente
          </div>
          <div>
            <h3 className="text-xl font-semibold text-zinc-950">
              Ripeti questo format nel tempo
            </h3>
            <p className="mt-1 text-sm leading-6 text-zinc-600">
              Pianifica in anticipo appuntamenti settimanali, mensili o con una RRULE personalizzata.
            </p>
          </div>
          {helperText ? <p className="text-sm text-zinc-500">{helperText}</p> : null}
        </div>
        <label className={`inline-flex items-center gap-3 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold ${toggleDisabled ? "text-zinc-400" : "text-zinc-700"}`}>
          <input
            type="checkbox"
            checked={value.enabled}
            onChange={(event) => onChange("enabled", event.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-rose-600 focus:ring-rose-500"
            disabled={toggleDisabled}
          />
          Attiva serie
        </label>
      </div>

      {value.enabled ? (
        <div className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <label className="space-y-2 text-sm font-medium text-zinc-700" htmlFor="series-name">
              <span>Nome serie *</span>
              <input
                id="series-name"
                value={value.seriesName}
                onChange={(event) => onChange("seriesName", event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                placeholder="Es. Jazz al chiostro · estate 2026"
              />
            </label>

            <label className="space-y-2 text-sm font-medium text-zinc-700" htmlFor="series-count">
              <span>Numero date</span>
              <input
                id="series-count"
                type="number"
                min="2"
                max="52"
                value={value.count}
                onChange={(event) => onChange("count", event.target.value)}
                className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                disabled={value.mode === "custom"}
              />
            </label>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-zinc-700">Cadenza</p>
            <div className="grid gap-3 md:grid-cols-3">
              {presetOptions.map((option) => {
                const active = value.mode === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => onChange("mode", option.value)}
                    className={`rounded-[24px] border px-4 py-4 text-left transition ${
                      active
                        ? "border-rose-300 bg-rose-50 text-rose-900"
                        : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                    }`}
                    aria-pressed={active}
                  >
                    <p className="font-semibold">{option.label}</p>
                    <p className="mt-1 text-sm leading-6 text-zinc-500">{option.description}</p>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => onChange("mode", "custom")}
                className={`rounded-[24px] border px-4 py-4 text-left transition ${
                  value.mode === "custom"
                    ? "border-amber-300 bg-amber-50 text-amber-900"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                }`}
                aria-pressed={value.mode === "custom"}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Regola personalizzata
                </div>
                <p className="mt-1 text-sm leading-6 text-zinc-500">
                  Supporta RRULE con FREQ, INTERVAL e COUNT per modellare format non standard.
                </p>
              </button>
            </div>
          </div>

          {value.mode === "custom" ? (
            <label className="block space-y-2 text-sm font-medium text-zinc-700" htmlFor="custom-recurrence-rule">
              <span>RRULE personalizzata *</span>
              <textarea
                id="custom-recurrence-rule"
                rows={3}
                value={value.customRule}
                onChange={(event) => onChange("customRule", event.target.value)}
                className="w-full rounded-3xl border border-zinc-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                placeholder="FREQ=WEEKLY;INTERVAL=3;COUNT=6"
              />
              <p className="text-xs text-zinc-500">
                Formato supportato: FREQ=DAILY|WEEKLY|MONTHLY;INTERVAL=n;COUNT=n.
              </p>
            </label>
          ) : null}

          {payload ? (
            <div className="rounded-[24px] border border-zinc-200 bg-white p-4 text-sm text-zinc-700">
              <div className="flex items-center gap-2 font-semibold text-zinc-950">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                {describeRecurrenceRule(payload.recurrenceRule)}
              </div>
              {previewDates.length > 0 ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {previewDates.slice(0, 6).map((instance, index) => (
                    <div key={`${instance.startDate.toISOString()}-${index}`} className="rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
                      <p className="font-medium text-zinc-950">Data {index + 1}</p>
                      <p className="mt-1">
                        {instance.startDate.toLocaleDateString("it-IT", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {error ? (
            <div className="flex items-start gap-2 rounded-[24px] border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700" role="alert">
              <CircleAlert className="mt-0.5 h-4 w-4" aria-hidden="true" />
              <p>{error}</p>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
