import type { EventRecord } from "@/lib/types";

type JsonLdEventProps = {
  event: EventRecord;
  url: string;
};

export function EventJsonLd({ event, url }: JsonLdEventProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description,
    startDate: event.startDate,
    endDate: event.endDate || undefined,
    eventStatus: event.status === "cancelled"
      ? "https://schema.org/EventCancelled"
      : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: event.venue,
      address: {
        "@type": "PostalAddress",
        streetAddress: event.address,
        addressLocality: event.city,
        addressRegion: "FC",
        addressCountry: "IT",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: event.latitude,
        longitude: event.longitude,
      },
    },
    organizer: {
      "@type": "Organization",
      name: event.organizer,
    },
    offers: event.price
      ? {
          "@type": "Offer",
          price: event.price,
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url,
        }
      : {
          "@type": "Offer",
          price: 0,
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url,
          isAccessibleForFree: true,
        },
    image: event.imageUrl || `${url.split("/events")[0]}/api/og?id=${event.id}`,
    url,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

type BreadcrumbItem = {
  name: string;
  url: string;
};

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function WebsiteJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "PiazzaViva",
    description: "PiazzaViva raccoglie eventi, festival e appuntamenti da vivere a Forlì e dintorni.",
    url: process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${process.env.NEXT_PUBLIC_BASE_URL || "https://piazzaviva.it"}/events?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
