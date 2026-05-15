"use client";

import { useEffect, useRef, useState } from "react";

const LEAFLET_STYLE_ID = "piazzaviva-leaflet-style";
const LEAFLET_SCRIPT_ID = "piazzaviva-leaflet-script";

type LeafletMapInstance = {
  setView: (center: [number, number], zoom: number) => LeafletMapInstance;
  remove: () => void;
};

type LeafletNamespace = {
  map: (element: HTMLDivElement) => LeafletMapInstance;
  tileLayer: (url: string, options: Record<string, unknown>) => { addTo: (map: LeafletMapInstance) => void };
  marker: (coords: [number, number]) => {
    addTo: (map: LeafletMapInstance) => { bindPopup: (html: string) => { openPopup: () => void } };
  };
};

type EventDetailMapProps = {
  latitude: number;
  longitude: number;
  venueName: string;
  address: string;
  city: string;
};

export default function EventDetailMap({ latitude, longitude, venueName, address, city }: EventDetailMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMapInstance | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

  useEffect(() => {
    if (!mapRef.current || typeof window === "undefined") return;

    let cancelled = false;

    const ensureStyle = () => {
      if (document.getElementById(LEAFLET_STYLE_ID)) return;
      const link = document.createElement("link");
      link.id = LEAFLET_STYLE_ID;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    };

    const initMap = () => {
      if (cancelled || !mapRef.current || mapInstanceRef.current) return;
      const L = (window as unknown as { L?: LeafletNamespace }).L;
      if (!L) {
        setError(true);
        return;
      }

      const map = L.map(mapRef.current).setView([latitude, longitude], 16);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      const popupHtml = `
        <div style="min-width:180px;font-family:system-ui">
          <h3 style="margin:0 0 4px;font-size:14px;font-weight:600">${venueName}</h3>
          <p style="margin:0;font-size:12px;color:#666">${address}, ${city}</p>
        </div>
      `;
      L.marker([latitude, longitude]).addTo(map).bindPopup(popupHtml).openPopup();

      mapInstanceRef.current = map;
      setLoaded(true);
      setError(false);
    };

    ensureStyle();

    if ((window as unknown as { L?: LeafletNamespace }).L) {
      initMap();
      return () => { cancelled = true; };
    }

    const existingScript = document.getElementById(LEAFLET_SCRIPT_ID) as HTMLScriptElement | null;
    const handleLoad = () => initMap();
    const handleError = () => { if (!cancelled) { setError(true); setLoaded(false); } };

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
      const s = document.getElementById(LEAFLET_SCRIPT_ID) as HTMLScriptElement | null;
      s?.removeEventListener("load", handleLoad);
      s?.removeEventListener("error", handleError);
    };
  }, [latitude, longitude, venueName, address, city]);

  useEffect(() => {
    return () => {
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  if (error) {
    return (
      <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-[24px] border border-zinc-200 bg-zinc-50 p-6 text-center">
        <p className="text-sm font-semibold text-zinc-700">{venueName}</p>
        <p className="text-sm text-zinc-500">{address}, {city}</p>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Apri in Google Maps
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        ref={mapRef}
        className="h-56 w-full overflow-hidden rounded-[24px] border border-zinc-200 shadow-sm"
      >
        {!loaded && (
          <div className="flex h-full items-center justify-center bg-zinc-50">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-rose-600" />
          </div>
        )}
      </div>
      <a
        href={googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-800"
      >
        Apri in Google Maps →
      </a>
    </div>
  );
}
