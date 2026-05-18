"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { EventCategory } from "@/lib/types";
import { categoryMeta } from "@/lib/types";
import { getWeekendRange } from "@/lib/date-utils";

const FORLI_CENTER: [number, number] = [44.2226, 12.0409];
const LEAFLET_STYLE_ID = "piazzaviva-leaflet-style";
const LEAFLET_SCRIPT_ID = "piazzaviva-leaflet-script";

type LeafletLayerGroup = {
  addTo: (map: LeafletMapInstance) => LeafletLayerGroup;
  clearLayers: () => void;
};

type LeafletMapInstance = {
  setView: (center: [number, number], zoom: number) => LeafletMapInstance;
  fitBounds: (bounds: unknown, options?: Record<string, unknown>) => void;
  remove: () => void;
};

type LeafletNamespace = {
  map: (element: HTMLDivElement) => LeafletMapInstance;
  tileLayer: (url: string, options: Record<string, unknown>) => { addTo: (map: LeafletMapInstance) => void };
  divIcon: (options: Record<string, unknown>) => unknown;
  marker: (coords: [number, number], options: { icon: unknown }) => {
    addTo: (layer: LeafletLayerGroup) => { bindPopup: (html: string) => void };
  };
  layerGroup: () => LeafletLayerGroup;
  latLngBounds: (coords: Array<[number, number]>) => { pad: (value: number) => unknown };
};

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

type DateFilter = "tutti" | "oggi" | "settimana" | "weekend" | "mese";

function matchesDateFilter(eventDate: Date, filter: DateFilter): boolean {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfWeek = new Date(startOfToday);
  endOfWeek.setDate(startOfToday.getDate() + 7);

  switch (filter) {
    case "oggi":
      return (
        eventDate.getFullYear() === now.getFullYear() &&
        eventDate.getMonth() === now.getMonth() &&
        eventDate.getDate() === now.getDate()
      );
    case "settimana":
      return eventDate >= startOfToday && eventDate < endOfWeek;
    case "mese":
      return eventDate.getFullYear() === now.getFullYear() && eventDate.getMonth() === now.getMonth();
    case "weekend": {
      const { start, end } = getWeekendRange(now);
      return eventDate >= start && eventDate <= end;
    }
    default:
      return true;
  }
}

const dateTabs: Array<{ value: DateFilter; label: string }> = [
  { value: "tutti", label: "Tutte le date" },
  { value: "oggi", label: "Oggi" },
  { value: "settimana", label: "Questa settimana" },
  { value: "weekend", label: "Weekend" },
  { value: "mese", label: "Questo mese" },
];

export default function EventMap({ events }: EventMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<LeafletNamespace | null>(null);
  const mapInstanceRef = useRef<LeafletMapInstance | null>(null);
  const markersRef = useRef<LeafletLayerGroup | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | "tutti">("tutti");
  const [selectedDate, setSelectedDate] = useState<DateFilter>("tutti");
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      const matchesCategory = selectedCategory === "tutti" || e.category === selectedCategory;
      const matchesDate = matchesDateFilter(new Date(e.startDate), selectedDate);
      return matchesCategory && matchesDate;
    });
  }, [events, selectedCategory, selectedDate]);

  useEffect(() => {
    if (!mapRef.current || typeof window === "undefined") return;

    let cancelled = false;

    const ensureLeafletStyle = () => {
      if (document.getElementById(LEAFLET_STYLE_ID)) return;
      const link = document.createElement("link");
      link.id = LEAFLET_STYLE_ID;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    };

    const initializeMap = () => {
      if (cancelled || !mapRef.current || mapInstanceRef.current) return;
      const leaflet = (window as unknown as { L?: LeafletNamespace }).L;
      if (!leaflet) {
        setMapError(true);
        return;
      }

      leafletRef.current = leaflet;
      const map = leaflet.map(mapRef.current).setView(FORLI_CENTER, 13);
      leaflet.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
      markersRef.current = leaflet.layerGroup().addTo(map);
      setMapLoaded(true);
      setMapError(false);
    };

    ensureLeafletStyle();

    const existingScript = document.getElementById(LEAFLET_SCRIPT_ID) as HTMLScriptElement | null;
    if ((window as unknown as { L?: LeafletNamespace }).L) {
      initializeMap();
      return () => {
        cancelled = true;
      };
    }

    const handleLoad = () => initializeMap();
    const handleError = () => {
      if (cancelled) return;
      setMapError(true);
      setMapLoaded(false);
    };

    if (existingScript) {
      existingScript.addEventListener("load", handleLoad);
      existingScript.addEventListener("error", handleError);
    } else {
      const script = document.createElement("script");
      script.id = LEAFLET_SCRIPT_ID;
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.addEventListener("load", handleLoad);
      script.addEventListener("error", handleError);
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      const script = document.getElementById(LEAFLET_SCRIPT_ID) as HTMLScriptElement | null;
      script?.removeEventListener("load", handleLoad);
      script?.removeEventListener("error", handleError);
    };
  }, []);

  useEffect(() => {
    const leaflet = leafletRef.current;
    const map = mapInstanceRef.current;
    const markers = markersRef.current;
    if (!leaflet || !map || !markers) return;

    markers.clearLayers();

    if (filteredEvents.length === 0) {
      map.setView(FORLI_CENTER, 13);
      return;
    }

    filteredEvents.forEach((event) => {
      const color = categoryColors[event.category] || "#666";
      const icon = leaflet.divIcon({
        className: "custom-marker",
        html: `<div style="background:${color};width:28px;height:28px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = leaflet.marker([event.latitude, event.longitude], { icon }).addTo(markers);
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

    const bounds = leaflet.latLngBounds(filteredEvents.map((event) => [event.latitude, event.longitude]));
    map.fitBounds(bounds.pad(0.15), { maxZoom: 14 });
  }, [filteredEvents]);

  useEffect(() => {
    return () => {
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
      markersRef.current = null;
      leafletRef.current = null;
    };
  }, []);

  const categories: Array<{ value: EventCategory | "tutti"; label: string }> = [
    { value: "tutti", label: "Tutti" },
    ...Object.entries(categoryMeta).map(([key, meta]) => ({
      value: key as EventCategory,
      label: meta.label,
    })),
  ];

  return (
    <div className="space-y-4">
      {/* Category filter */}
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

      {/* Date filter */}
      <div className="flex flex-wrap gap-2">
        {dateTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setSelectedDate(tab.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              selectedDate === tab.value
                ? "bg-rose-700 text-white"
                : "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm text-zinc-600">
        <span>{filteredEvents.length} eventi sulla mappa</span>
        <Link href="/events" className="font-semibold text-rose-700">
          Vista lista →
        </Link>
      </div>

      {mapError ? (
        <div className="flex h-[500px] w-full flex-col items-center justify-center gap-3 rounded-[28px] border border-red-200 bg-red-50 p-6 text-center shadow-sm lg:h-[600px]">
          <p className="text-lg font-semibold text-red-900">Impossibile caricare la mappa</p>
          <p className="max-w-md text-sm leading-6 text-red-800">
            La libreria della mappa non è disponibile in questo momento. Riprova a ricaricare la pagina oppure usa la vista lista per continuare l&apos;esplorazione.
          </p>
          <Link href="/events" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-800 shadow-sm ring-1 ring-red-200 transition hover:bg-red-100">
            Apri la lista eventi
          </Link>
        </div>
      ) : (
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
      )}
    </div>
  );
}
