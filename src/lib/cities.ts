import { prisma } from "@/lib/db";

export type CityConfig = {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
  description: string;
};

export const SUPPORTED_CITIES: CityConfig[] = [
  {
    slug: "forli",
    name: "Forlì",
    latitude: 44.222,
    longitude: 12.041,
    description: "Capoluogo della provincia, cuore culturale della Romagna.",
  },
  {
    slug: "cesena",
    name: "Cesena",
    latitude: 44.1396,
    longitude: 12.2432,
    description: "Città universitaria e sede della Biblioteca Malatestiana.",
  },
  {
    slug: "ravenna",
    name: "Ravenna",
    latitude: 44.4175,
    longitude: 12.1991,
    description: "Capitale dei mosaici bizantini, patrimonio UNESCO.",
  },
  {
    slug: "rimini",
    name: "Rimini",
    latitude: 44.0594,
    longitude: 12.5683,
    description: "Capitale della Riviera Romagnola e del divertimento.",
  },
];

export function getCityBySlug(slug: string): CityConfig | undefined {
  return SUPPORTED_CITIES.find((c) => c.slug === slug);
}

export function getDefaultCity(): CityConfig {
  return SUPPORTED_CITIES[0]; // Forlì
}

export function getCityNameFromSlug(slug: string): string {
  return getCityBySlug(slug)?.name || slug;
}

export async function ensureCitiesSeeded() {
  const count = await prisma.city.count();
  if (count > 0) return;

  for (const city of SUPPORTED_CITIES) {
    await prisma.city.upsert({
      where: { slug: city.slug },
      update: {},
      create: {
        slug: city.slug,
        name: city.name,
        latitude: city.latitude,
        longitude: city.longitude,
        description: city.description,
        enabled: true,
      },
    });
  }
}

export async function getEnabledCities() {
  await ensureCitiesSeeded();
  return prisma.city.findMany({
    where: { enabled: true },
    orderBy: { name: "asc" },
  });
}

export async function getCityEvents(citySlug: string, limit = 50) {
  const city = getCityBySlug(citySlug);
  if (!city) return [];

  const events = await prisma.event.findMany({
    where: {
      status: "published",
      city: city.name,
      startDate: { gte: new Date() },
    },
    orderBy: { startDate: "asc" },
    take: limit,
  });

  return events;
}

export async function getCityEventStats() {
  const cities = SUPPORTED_CITIES;
  const stats = await Promise.all(
    cities.map(async (city) => {
      const count = await prisma.event.count({
        where: { status: "published", city: city.name },
      });
      return { ...city, eventCount: count };
    }),
  );
  return stats;
}
