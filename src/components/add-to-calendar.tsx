"use client";

import { useState } from "react";

type AddToCalendarProps = {
  eventId: string;
  title: string;
  startDate: string;
  endDate?: string;
  venue: string;
  address: string;
  city: string;
  description: string;
  latitude: number;
  longitude: number;
};

export default function AddToCalendar({
  eventId,
  title,
  startDate,
  endDate,
  venue,
  address,
  city,
  description,
  latitude,
  longitude,
}: AddToCalendarProps) {
  const [open, setOpen] = useState(false);

  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date(start.getTime() + 2 * 60 * 60 * 1000);

  function formatGoogleDate(d: Date) {
    return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  const locationLabel = `${venue}, ${address}, ${city}`;
  const mapUrl = `https://maps.google.com/?q=${latitude},${longitude}`;
  const eventDetails = `${description.slice(0, 300)}\n\nMappa: ${mapUrl}`;
  const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${formatGoogleDate(start)}/${formatGoogleDate(end)}&location=${encodeURIComponent(locationLabel)}&details=${encodeURIComponent(eventDetails)}`;

  const outlookParams = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    startdt: start.toISOString(),
    enddt: end.toISOString(),
    subject: title,
    body: description.slice(0, 300),
    location: `${venue}, ${address}, ${city}`,
  });
  const outlookUrl = `https://outlook.live.com/calendar/0/deeplink/compose?${outlookParams.toString()}`;

  const icsUrl = `/api/calendar/event/${eventId}`;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Aggiungi al calendario"
      >
        📅 Aggiungi al calendario
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl"
            role="menu"
          >
            <a
              href={googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-zinc-700 transition hover:bg-zinc-50"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="text-lg" aria-hidden="true">📱</span>
              Google Calendar
            </a>
            <a
              href={icsUrl}
              download
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-zinc-700 transition hover:bg-zinc-50"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="text-lg" aria-hidden="true">🍎</span>
              Apple Calendar (.ics)
            </a>
            <a
              href={outlookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-zinc-700 transition hover:bg-zinc-50"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="text-lg" aria-hidden="true">📧</span>
              Outlook
            </a>
            <a
              href={icsUrl}
              download
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-zinc-700 transition hover:bg-zinc-50"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="text-lg" aria-hidden="true">📥</span>
              Scarica file .ics
            </a>
          </div>
        </>
      )}
    </div>
  );
}
