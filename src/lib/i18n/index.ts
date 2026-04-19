import itMessages from "./it.json";
import enMessages from "./en.json";

export type Locale = "it" | "en";
type Messages = typeof itMessages;

const messages: Record<Locale, Messages> = {
  it: itMessages,
  en: enMessages,
};

export const defaultLocale: Locale = "it";
export const locales: Locale[] = ["it", "en"];

export function getMessages(locale: Locale = defaultLocale): Messages {
  return messages[locale] || messages[defaultLocale];
}

// Nested key access: t("common.login") => "Accedi"
export function t(locale: Locale, key: string): string {
  const msgs = getMessages(locale);
  const parts = key.split(".");
  let current: unknown = msgs;

  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return key; // fallback to key if not found
    }
  }

  return typeof current === "string" ? current : key;
}

export function getLocaleFromCookie(cookieValue: string | undefined): Locale {
  if (cookieValue && locales.includes(cookieValue as Locale)) {
    return cookieValue as Locale;
  }
  return defaultLocale;
}

export function getLocaleFromHeaders(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return defaultLocale;
  const preferred = acceptLanguage.split(",")[0]?.split("-")[0]?.trim().toLowerCase();
  if (preferred && locales.includes(preferred as Locale)) {
    return preferred as Locale;
  }
  return defaultLocale;
}
