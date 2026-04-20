"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import Link from "next/link";
import type { EventCategory } from "@/lib/types";
import { categoryMeta } from "@/lib/types";

const FORLI_CENTER: [number, number] = [44.2226, 12.0409];

const categoryColors: Record<EventCategory, string> = {
  cultura: "#f59e0b",
  musica: "#d946ef",
  cibo: "#f97316",
  sport: "#10b981",
  universita: "#0ea5e9",
  famiglia: "#f43f5e",
  tradizione: "#ef4444",
  social: "#78716c",
};

type EventForMap = {
  id: string;
  title: string;
  venue: string;
  city: string;
  category: EventCategory;
  startDate: string;
  latitude: number;
  longitude: number;
};

type EventMapProps = {
  events: EventForMap[];
};

export default function EventMap({ events }: EventMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | "tutti">("tutti");
  const [mapLoaded, setMapLoaded] = useState(false);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === "tutti") return events;
    return events.filter((e) => e.category === selectedCategory);
  }, [events, selectedCategory]);

  useEffect(() => {
    if (!mapRef.current) return;

    let map: { remove: () => void } | null = null;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => {
      if (!mapRef.current) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const L = (window as any).L;
      if (!L) return;

      map = L.map(mapRef.current).setView(FORLI_CENTER, 13);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      filteredEvents.forEach((event) => {
        const color = categoryColors[event.category] || "#666";
        const icon = L.divIcon({
          className: "custom-marker",
          html: `<div style="background:${color};width:28px;height:28px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = L.marker([event.latitude, event.longitude], { icon }).addTo(map);
        const meta = categoryMeta[event.category];
        marker.bindPopup(`
          <div style="min-width:200px;font-family:system-ui">
            <div style="display:inline-block;background:${color}20;color:${color};padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600;margin-bottom:6px">
              ${meta?.label || event.category}
            </div>
            <h3 style="margin:4px 0;font-size:15px;font-weight:600">${event.title}</h3>
            <p style="margin:2px 0;font-size:12px;color:#666">${event.venue} · ${event.city}</p>
            <p style="margin:2px 0;font-size:12px;color:#666">${new Date(event.startDate).toLocaleDateString("it-IT", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
            <a href="/events/${event.id}" style="display:inline-block;margin-top:8px;color:#be123c;font-size:12px;font-weight:600;text-decoration:none">Scopri l'evento →</a>
          </div>
        `);
      });

      setMapLoaded(true);
    };
    document.head.appendChild(script);

    return () => {
      if (map) {
        try { map.remove(); } catch { /* ignore */ }
      }
    };
  }, [filteredEvents]);

  const categories: Array<{ value: EventCategory | "tutti"; label: string }> = [
    { value: "tutti", label: "Tutti" },
    ...Object.entries(categoryMeta).map(([key, meta]) => ({
      value: key as EventCategory,
      label: meta.label,
    })),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.value}
            type="button"
            onClick={() => setSelectedCategory(cat.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              selectedCategory === cat.value
                ? "bg-zinc-950 text-white"
                : "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm text-zinc-600">
        <span>{filteredEvents.length} eventi sulla mappa</span>
        <Link href="/events" className="font-semibold text-rose-700">
          Vista lista →
        </Link>
      </div>

      <div
        ref={mapRef}
        className="h-[500px] w-full overflow-hidden rounded-[28px] border border-zinc-200 shadow-sm lg:h-[600px]"
      >
        {!mapLoaded && (
          <div className="flex h-full items-center justify-center bg-zinc-50">
            <p className="text-sm text-zinc-500">Caricamento mappa...</p>
          </div>
        )}
      </div>
    </div>
  );
}
