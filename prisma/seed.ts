// Seed script: populate DB with realistic Romagna demo data for pitch/demo scenarios
// Usage: npx tsx prisma/seed.ts

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import path from "path";
import crypto from "crypto";

const dbPath = path.resolve(process.cwd(), "dev.db");
const adapter = new PrismaLibSql({
  url: process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || `file:${dbPath}`,
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
});
const prisma = new PrismaClient({ adapter });

const DEFAULT_PASSWORD = "piazzaviva-demo-2025";

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function addDays(days: number, hour: number, minute = 0, durationHours = 2.5) {
  const start = new Date();
  start.setDate(start.getDate() + days);
  start.setHours(hour, minute, 0, 0);
  const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000);
  return { start, end };
}

function json<T>(value: T): string {
  return JSON.stringify(value);
}

function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function pick<T>(items: T[], rand: () => number): T {
  return items[Math.floor(rand() * items.length)];
}

type OrganizerSeed = {
  email: string;
  name: string;
  bio: string;
  interests: string[];
  verificationTier: string;
  commissionRate: number;
  stripeAccountId: string;
  calendarToken: string;
};

type VenueSeed = {
  name: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  capacity: number;
  description: string;
  claimBy: string;
  photos: string[];
  preferredCategories: string[];
  vibes: string[];
};

type TicketTierSeed = {
  type: string;
  price: number | null;
};

type EventSeed = {
  title: string;
  description: string;
  city: string;
  venueName: string;
  organizerEmail: string;
  category: string;
  startOffset: number;
  hour: number;
  minute?: number;
  durationHours?: number;
  featured?: boolean;
  source?: string;
  capacity?: number;
  basePrice?: number | null;
  image: string;
  imageUrl: string;
  ticketTiers: TicketTierSeed[];
};

const adminSeed = {
  email: "admin@piazzaviva.it",
  name: "Admin Piazza Viva",
  bio: "Amministra partnership, fiducia e qualità del catalogo eventi romagnolo.",
};

const organizerSeeds: OrganizerSeed[] = [
  {
    email: "proloco@forli.it",
    name: "Pro Loco Forlì",
    bio: "Coordina mercati, feste di piazza e appuntamenti che valorizzano il centro storico e i quartieri di Forlì.",
    interests: ["mercati", "cibo", "comunita", "famiglia"],
    verificationTier: "verified",
    commissionRate: 4,
    stripeAccountId: "acct_proloco_forli",
    calendarToken: "calendar-proloco-forli",
  },
  {
    email: "cultura@comune.forli.fc.it",
    name: "Comune di Forlì",
    bio: "Programmazione istituzionale tra cultura civica, grandi appuntamenti pubblici e iniziative diffuse per residenti e visitatori.",
    interests: ["cultura", "musica", "comunita", "arte"],
    verificationTier: "municipal_partner",
    commissionRate: 3,
    stripeAccountId: "acct_comune_forli",
    calendarToken: "calendar-comune-forli",
  },
  {
    email: "info@associazionesandomenico.it",
    name: "Associazione Culturale San Domenico",
    bio: "Cura rassegne teatrali, mostre, incontri letterari e progetti formativi tra Forlì e Cesena.",
    interests: ["teatro", "arte", "mostre", "letteratura"],
    verificationTier: "featured_partner",
    commissionRate: 5,
    stripeAccountId: "acct_sandomenico",
    calendarToken: "calendar-san-domenico",
  },
  {
    email: "programmazione@romagnalive.it",
    name: "Romagna Live",
    bio: "Private promoter specializzato in live music, festival urbani e format pop che attraggono pubblico giovane e turistico.",
    interests: ["musica", "festival", "nightlife", "street-food"],
    verificationTier: "featured_partner",
    commissionRate: 6,
    stripeAccountId: "acct_romagnalive",
    calendarToken: "calendar-romagnalive",
  },
  {
    email: "eventi@rivierasportclub.it",
    name: "Riviera Sport Club",
    bio: "Organizza community run, tornei cittadini, appuntamenti wellness e format sportivi accessibili in tutta la Romagna.",
    interests: ["sport", "wellness", "community", "outdoor"],
    verificationTier: "verified",
    commissionRate: 4.5,
    stripeAccountId: "acct_rivierasportclub",
    calendarToken: "calendar-riviera-sport",
  },
];

const attendeeSeeds = [
  ["martina.bellini@piazzaviva.it", "Martina Bellini", "Ama concerti al tramonto, laboratori creativi e mercati artigianali.", ["musica", "mercati", "arte"]],
  ["luca.valentini@piazzaviva.it", "Luca Valentini", "Corre ogni weekend e segue eventi sportivi e community run.", ["sport", "wellness", "community"]],
  ["chiara.rinaldi@piazzaviva.it", "Chiara Rinaldi", "Appassionata di teatro contemporaneo e mostre immersive.", ["teatro", "arte", "mostre"]],
  ["giorgio.conti@piazzaviva.it", "Giorgio Conti", "Food lover romagnolo: street food, sagre e degustazioni sono il suo habitat.", ["cibo", "festival", "mercati"]],
  ["elisa.fabbri@piazzaviva.it", "Elisa Fabbri", "Porta spesso i bambini agli eventi family-friendly del territorio.", ["famiglia", "laboratori", "mercati"]],
  ["matteo.bianchi@piazzaviva.it", "Matteo Bianchi", "Fotografo urbano, adora festival musicali e installazioni outdoor.", ["musica", "arte", "fotografia"]],
  ["sofia.rossi@piazzaviva.it", "Sofia Rossi", "Segue rassegne culturali e dibattiti con una passione per i luoghi storici.", ["cultura", "storia", "letteratura"]],
  ["davide.ricci@piazzaviva.it", "Davide Ricci", "Sempre in cerca di nuovi format community e serate sociali in città.", ["community", "nightlife", "social"]],
  ["alessia.giordani@piazzaviva.it", "Alessia Giordani", "Preferisce eventi gratuiti in piazza, food market e appuntamenti per incontrare persone.", ["comunita", "mercati", "cibo"]],
  ["francesco.moretti@piazzaviva.it", "Francesco Moretti", "Segue con costanza basket, running e festival sportivi locali.", ["sport", "basket", "running"]],
  ["serena.marini@piazzaviva.it", "Serena Marini", "Studentessa fuori sede che salva eventi consigliati e riceve promemoria push.", ["musica", "teatro", "studenti"]],
  ["nicolo.sarti@piazzaviva.it", "Nicolò Sarti", "Ama il cinema all'aperto e le serate che mixano cultura e socialità.", ["cinema", "cultura", "social"]],
  ["anna.guerra@piazzaviva.it", "Anna Guerra", "Organizza uscite di gruppo per mercatini, fiere e laboratori per bambini.", ["famiglia", "mercati", "comunita"]],
  ["tommaso.mancini@piazzaviva.it", "Tommaso Mancini", "Vuole vedere più concerti indie e progetti creativi in Romagna.", ["musica", "indie", "arte"]],
  ["beatrice.zani@piazzaviva.it", "Beatrice Zani", "Colleziona eventi food & wine e itinerari del gusto tra Forlì e Rimini.", ["cibo", "vino", "degustazioni"]],
  ["giulia.santini@piazzaviva.it", "Giulia Santini", "Pratica yoga, pilates e segue community benessere in spiaggia e nei parchi.", ["wellness", "sport", "outdoor"]],
  ["federico.neri@piazzaviva.it", "Federico Neri", "Ama i festival del fumetto, i live set e le produzioni pop.", ["festival", "fumetto", "musica"]],
  ["laura.costa@piazzaviva.it", "Laura Costa", "Cerca sempre nuovi eventi accessibili e ben organizzati per uscire in compagnia.", ["teatro", "comunita", "cultura"]],
] as const;

const citySeeds = [
  {
    slug: "forli",
    name: "Forlì",
    latitude: 44.2226,
    longitude: 12.0407,
    description: "Hub primario di Piazza Viva: piazze, teatri, festival diffusi e comunità locali.",
  },
  {
    slug: "cesena",
    name: "Cesena",
    latitude: 44.1396,
    longitude: 12.2433,
    description: "Città malatestiana perfetta per rassegne culturali, mercati e community event.",
  },
  {
    slug: "rimini",
    name: "Rimini",
    latitude: 44.0679,
    longitude: 12.5695,
    description: "Polo costiero per eventi lifestyle, musica, sport e format ad alta vocazione turistica.",
  },
];

const venueSeeds: VenueSeed[] = [
  {
    name: "Teatro Diego Fabbri",
    city: "Forlì",
    address: "Corso Armando Diaz 47, Forlì",
    latitude: 44.2234,
    longitude: 12.0419,
    capacity: 720,
    description: "Il teatro di riferimento del centro storico, ideale per prosa, danza, gala e matinée per famiglie.",
    claimBy: "info@associazionesandomenico.it",
    photos: [
      "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
    ],
    preferredCategories: ["teatro", "danza", "musica"],
    vibes: ["elegante", "centrale", "istituzionale"],
  },
  {
    name: "Fiera di Forlì",
    city: "Forlì",
    address: "Via Punta di Ferro 2, Forlì",
    latitude: 44.2108,
    longitude: 12.0604,
    capacity: 4200,
    description: "Spazio modulare per fiere, festival food, convention, family expo e grandi community gathering.",
    claimBy: "programmazione@romagnalive.it",
    photos: [
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
    ],
    preferredCategories: ["festival", "mercati", "comunita", "cibo"],
    vibes: ["capiente", "versatile", "family-friendly"],
  },
  {
    name: "Piazza Saffi",
    city: "Forlì",
    address: "Piazza Aurelio Saffi, Forlì",
    latitude: 44.2227,
    longitude: 12.0404,
    capacity: 5000,
    description: "La piazza simbolo di Forlì: grandi concerti, mercati cittadini, festival civici e appuntamenti gratuiti.",
    claimBy: "cultura@comune.forli.fc.it",
    photos: [
      "https://images.unsplash.com/photo-1464375117522-1311dd7d0f50?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80",
    ],
    preferredCategories: ["musica", "mercati", "sport", "comunita"],
    vibes: ["iconica", "aperta", "cittadina"],
  },
  {
    name: "Arena San Domenico",
    city: "Forlì",
    address: "Piazza Guido da Montefeltro 12, Forlì",
    latitude: 44.2218,
    longitude: 12.0412,
    capacity: 1200,
    description: "Arena a cielo aperto perfetta per cinema sotto le stelle, live set e rassegne culturali serali.",
    claimBy: "info@associazionesandomenico.it",
    photos: [
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
    ],
    preferredCategories: ["cinema", "musica", "arte"],
    vibes: ["serale", "suggestiva", "culturale"],
  },
  {
    name: "Rocca di Ravaldino",
    city: "Forlì",
    address: "Via Giovanni dalle Bande Nere, Forlì",
    latitude: 44.2199,
    longitude: 12.0368,
    capacity: 650,
    description: "Fortezza storica con un immaginario perfetto per eventi heritage, street art e format immersivi.",
    claimBy: "cultura@comune.forli.fc.it",
    photos: [
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80",
    ],
    preferredCategories: ["storia", "arte", "musica"],
    vibes: ["storica", "panoramica", "esperienziale"],
  },
  {
    name: "Corte della Biblioteca Malatestiana",
    city: "Cesena",
    address: "Piazza Bufalini 1, Cesena",
    latitude: 44.1384,
    longitude: 12.2442,
    capacity: 900,
    description: "Cortile e spazi adiacenti alla Biblioteca Malatestiana, ideali per rassegne colte, jazz e mostre.",
    claimBy: "info@associazionesandomenico.it",
    photos: [
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1497032205916-ac775f0649ae?auto=format&fit=crop&w=1200&q=80",
    ],
    preferredCategories: ["cultura", "musica", "mostre"],
    vibes: ["colta", "intima", "heritage"],
  },
  {
    name: "Piazza del Popolo Cesena",
    city: "Cesena",
    address: "Piazza del Popolo, Cesena",
    latitude: 44.1399,
    longitude: 12.2437,
    capacity: 3200,
    description: "La piazza degli eventi diffusi di Cesena: street food, mercati serali, community sport e feste civiche.",
    claimBy: "proloco@forli.it",
    photos: [
      "https://images.unsplash.com/photo-1521334884684-d80222895322?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1200&q=80",
    ],
    preferredCategories: ["mercati", "festival", "sport", "cibo"],
    vibes: ["viva", "urbana", "trasversale"],
  },
  {
    name: "Piazzale Fellini",
    city: "Rimini",
    address: "Piazzale Federico Fellini, Rimini",
    latitude: 44.0727,
    longitude: 12.5764,
    capacity: 4500,
    description: "Grande palco urbano sul mare, perfetto per format turistici, sportivi e musicali ad alta visibilità.",
    claimBy: "programmazione@romagnalive.it",
    photos: [
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80",
    ],
    preferredCategories: ["musica", "sport", "festival", "community"],
    vibes: ["marittima", "turistica", "scenografica"],
  },
  {
    name: "Arena Castel Sismondo",
    city: "Rimini",
    address: "Piazza Malatesta, Rimini",
    latitude: 44.0609,
    longitude: 12.5649,
    capacity: 1800,
    description: "Arena monumentale nel cuore di Rimini per teatro urbano, cinema d'autore e festival serali.",
    claimBy: "info@associazionesandomenico.it",
    photos: [
      "https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
    ],
    preferredCategories: ["teatro", "cinema", "arte"],
    vibes: ["monumentale", "night-event", "premium"],
  },
];

const futureEventSeeds: EventSeed[] = [
  {
    title: "Concerto sinfonico sotto le stelle",
    description: "Orchestra cittadina, videomapping sulla facciata del municipio e grande platea open-air nel cuore di Forlì.",
    city: "Forlì",
    venueName: "Piazza Saffi",
    organizerEmail: "cultura@comune.forli.fc.it",
    category: "musica",
    startOffset: 3,
    hour: 21,
    featured: true,
    source: "verified",
    capacity: 2800,
    basePrice: null,
    image: "concerto sinfonico piazza",
    imageUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Otello — nuova stagione di prosa",
    description: "Una produzione contemporanea con cast nazionale, talk post-spettacolo e drink finale nel foyer del Teatro Diego Fabbri.",
    city: "Forlì",
    venueName: "Teatro Diego Fabbri",
    organizerEmail: "info@associazionesandomenico.it",
    category: "teatro",
    startOffset: 5,
    hour: 20,
    minute: 45,
    durationHours: 2.75,
    featured: true,
    source: "manual",
    capacity: 680,
    basePrice: 24,
    image: "spettacolo teatrale otello",
    imageUrl: "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 24 },
      { type: "ridotto", price: 16 },
      { type: "VIP", price: 38 },
    ],
  },
  {
    title: "Festival della Piadina & Vini di Romagna",
    description: "Tre serate con sfogline, banchi dei vignaioli, laboratori del gusto e musica folk dal vivo alla Fiera di Forlì.",
    city: "Forlì",
    venueName: "Fiera di Forlì",
    organizerEmail: "proloco@forli.it",
    category: "food-festival",
    startOffset: 7,
    hour: 19,
    durationHours: 4,
    featured: true,
    source: "manual",
    capacity: 2200,
    basePrice: 8,
    image: "festival piadina vini",
    imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 8 },
      { type: "ridotto", price: 5 },
      { type: "VIP", price: 18 },
    ],
  },
  {
    title: "Forlì Visionaria — mostra immersiva",
    description: "Installazioni luminose, sound design e percorso narrativo sulle trasformazioni della città dal Novecento a oggi.",
    city: "Forlì",
    venueName: "Rocca di Ravaldino",
    organizerEmail: "info@associazionesandomenico.it",
    category: "mostra",
    startOffset: 9,
    hour: 18,
    featured: true,
    source: "verified",
    capacity: 450,
    basePrice: 12,
    image: "mostra immersiva rocca",
    imageUrl: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 12 },
      { type: "ridotto", price: 8 },
      { type: "VIP", price: 22 },
    ],
  },
  {
    title: "Run for Community 10K",
    description: "Corsa cittadina competitiva e 5K inclusiva con village finale, ristoro healthy e DJ set di chiusura.",
    city: "Forlì",
    venueName: "Piazza Saffi",
    organizerEmail: "eventi@rivierasportclub.it",
    category: "sport",
    startOffset: 12,
    hour: 8,
    durationHours: 5,
    source: "manual",
    capacity: 1600,
    basePrice: 18,
    image: "corsa urbana community",
    imageUrl: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 18 },
      { type: "ridotto", price: 12 },
      { type: "VIP", price: 30 },
    ],
  },
  {
    title: "Mercato creativo dei Portici",
    description: "Design indipendente, stampe, ceramiche, second hand selezionato e workshop gratuiti per tutto il giorno.",
    city: "Forlì",
    venueName: "Piazza Saffi",
    organizerEmail: "proloco@forli.it",
    category: "mercato",
    startOffset: 14,
    hour: 10,
    durationHours: 8,
    source: "manual",
    capacity: 3000,
    basePrice: null,
    image: "mercato artigianale portici",
    imageUrl: "https://images.unsplash.com/photo-1521334884684-d80222895322?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Cinema in Arena — La strada dei sogni",
    description: "Una serata di cinema italiano restaurato con introduzione critica e food corner locale nel chiostro.",
    city: "Forlì",
    venueName: "Arena San Domenico",
    organizerEmail: "cultura@comune.forli.fc.it",
    category: "cinema",
    startOffset: 16,
    hour: 21,
    durationHours: 2.25,
    source: "verified",
    capacity: 950,
    basePrice: 7,
    image: "cinema arena san domenico",
    imageUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 7 },
      { type: "ridotto", price: 5 },
      { type: "gratuito", price: null },
    ],
  },
  {
    title: "Notte folk alla Rocca",
    description: "Balli popolari, racconti di Romagna e live band in una serata che unisce memoria e socialità.",
    city: "Forlì",
    venueName: "Rocca di Ravaldino",
    organizerEmail: "programmazione@romagnalive.it",
    category: "musica",
    startOffset: 18,
    hour: 20,
    durationHours: 3.5,
    source: "scraped",
    capacity: 520,
    basePrice: 15,
    image: "notte folk rocca",
    imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 15 },
      { type: "ridotto", price: 10 },
      { type: "VIP", price: 26 },
    ],
  },
  {
    title: "Forum del volontariato romagnolo",
    description: "Talk, tavoli di co-progettazione, stand delle associazioni e sessioni di matching tra cittadini e realtà locali.",
    city: "Forlì",
    venueName: "Fiera di Forlì",
    organizerEmail: "cultura@comune.forli.fc.it",
    category: "community",
    startOffset: 21,
    hour: 9,
    durationHours: 7,
    source: "verified",
    capacity: 1800,
    basePrice: null,
    image: "forum volontariato romagnolo",
    imageUrl: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Family Lab — teatro d'ombre",
    description: "Laboratorio narrativo per bambini 6-11 anni con costruzione delle sagome e mini performance finale con le famiglie.",
    city: "Forlì",
    venueName: "Teatro Diego Fabbri",
    organizerEmail: "info@associazionesandomenico.it",
    category: "famiglia",
    startOffset: 23,
    hour: 16,
    durationHours: 2,
    source: "manual",
    capacity: 120,
    basePrice: 10,
    image: "laboratorio teatro ombre bambini",
    imageUrl: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 10 },
      { type: "ridotto", price: 6 },
      { type: "gratuito", price: null },
    ],
  },
  {
    title: "Indie Weekend Romagna",
    description: "Due giorni di live indie-pop, food truck curati e area chill tra installazioni luminose e creator station.",
    city: "Forlì",
    venueName: "Arena San Domenico",
    organizerEmail: "programmazione@romagnalive.it",
    category: "musica",
    startOffset: 26,
    hour: 19,
    durationHours: 4.5,
    featured: true,
    source: "scraped",
    capacity: 1100,
    basePrice: 22,
    image: "festival indie arena",
    imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 22 },
      { type: "ridotto", price: 14 },
      { type: "VIP", price: 35 },
    ],
  },
  {
    title: "Forlì Comics & Games Expo",
    description: "Creator alley, tornei cosplay, area retrogaming e panel con illustratori romagnoli e ospiti nazionali.",
    city: "Forlì",
    venueName: "Fiera di Forlì",
    organizerEmail: "programmazione@romagnalive.it",
    category: "festival",
    startOffset: 29,
    hour: 11,
    durationHours: 8,
    source: "manual",
    capacity: 2600,
    basePrice: 14,
    image: "fumetto games expo",
    imageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 14 },
      { type: "ridotto", price: 9 },
      { type: "VIP", price: 24 },
    ],
  },
  {
    title: "Cena in bianco solidale",
    description: "Lunghissima tavolata in piazza a sostegno dei progetti educativi cittadini, dress code total white e musica acustica.",
    city: "Forlì",
    venueName: "Piazza Saffi",
    organizerEmail: "proloco@forli.it",
    category: "community",
    startOffset: 31,
    hour: 20,
    durationHours: 4,
    source: "verified",
    capacity: 1400,
    basePrice: null,
    image: "cena in bianco piazza",
    imageUrl: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Gala di danza contemporanea",
    description: "Compagnie emergenti e ospiti internazionali in un gala pensato per pubblico locale, scuole e operatori culturali.",
    city: "Forlì",
    venueName: "Teatro Diego Fabbri",
    organizerEmail: "info@associazionesandomenico.it",
    category: "danza",
    startOffset: 34,
    hour: 20,
    minute: 30,
    durationHours: 2.25,
    source: "manual",
    capacity: 640,
    basePrice: 28,
    image: "gala danza contemporanea",
    imageUrl: "https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 28 },
      { type: "ridotto", price: 18 },
      { type: "VIP", price: 42 },
    ],
  },
  {
    title: "Mercato agricolo d'autunno",
    description: "Produttori locali, laboratori sul riuso, cassette solidali e area degustazioni nel centro di Forlì.",
    city: "Forlì",
    venueName: "Piazza Saffi",
    organizerEmail: "proloco@forli.it",
    category: "mercato",
    startOffset: 37,
    hour: 9,
    durationHours: 7,
    source: "manual",
    capacity: 2400,
    basePrice: null,
    image: "mercato agricolo autunno",
    imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "3x3 Summer Finals",
    description: "Finali cittadine con speaker, mini court per i più piccoli e area street style in centro.",
    city: "Forlì",
    venueName: "Piazza Saffi",
    organizerEmail: "eventi@rivierasportclub.it",
    category: "sport",
    startOffset: 40,
    hour: 18,
    durationHours: 5,
    source: "scraped",
    capacity: 1300,
    basePrice: 5,
    image: "torneo basket 3x3",
    imageUrl: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 5 },
      { type: "ridotto", price: 3 },
      { type: "gratuito", price: null },
    ],
  },
  {
    title: "Festival dei cori romagnoli",
    description: "Serata corale intergenerazionale con ensemble di Forlì, Cesena e Rimini e gran finale partecipato.",
    city: "Forlì",
    venueName: "Arena San Domenico",
    organizerEmail: "cultura@comune.forli.fc.it",
    category: "musica",
    startOffset: 43,
    hour: 20,
    durationHours: 3,
    source: "verified",
    capacity: 900,
    basePrice: 9,
    image: "festival cori romagnoli",
    imageUrl: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 9 },
      { type: "ridotto", price: 6 },
      { type: "gratuito", price: null },
    ],
  },
  {
    title: "Street art live session alla Rocca",
    description: "Writer, illustratori e performer trasformano la Rocca in un laboratorio urbano aperto fino a tarda sera.",
    city: "Forlì",
    venueName: "Rocca di Ravaldino",
    organizerEmail: "cultura@comune.forli.fc.it",
    category: "arte",
    startOffset: 46,
    hour: 17,
    durationHours: 5,
    source: "scraped",
    capacity: 500,
    basePrice: null,
    image: "street art live rocca",
    imageUrl: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Concerto all'alba in Malatestiana",
    description: "Piano e archi al sorgere del sole nel cortile della Biblioteca Malatestiana con colazione finale locale.",
    city: "Cesena",
    venueName: "Corte della Biblioteca Malatestiana",
    organizerEmail: "info@associazionesandomenico.it",
    category: "musica",
    startOffset: 6,
    hour: 6,
    durationHours: 2,
    source: "verified",
    capacity: 420,
    basePrice: 12,
    image: "concerto alba cesena",
    imageUrl: "https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 12 },
      { type: "ridotto", price: 8 },
      { type: "VIP", price: 20 },
    ],
  },
  {
    title: "Cesena Street Food Parade",
    description: "Food truck selezionati, concerti busking e area family nel cuore della città per due giorni di gusto.",
    city: "Cesena",
    venueName: "Piazza del Popolo Cesena",
    organizerEmail: "proloco@forli.it",
    category: "food-festival",
    startOffset: 11,
    hour: 18,
    durationHours: 5,
    source: "scraped",
    capacity: 2600,
    basePrice: null,
    image: "street food cesena",
    imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Malatesta Trail urbano",
    description: "Urban trail tra scalinate, piazze e punti panoramici con pacco gara, medal reveal e ristoro finale.",
    city: "Cesena",
    venueName: "Piazza del Popolo Cesena",
    organizerEmail: "eventi@rivierasportclub.it",
    category: "sport",
    startOffset: 17,
    hour: 8,
    durationHours: 4,
    source: "manual",
    capacity: 900,
    basePrice: 20,
    image: "urban trail cesena",
    imageUrl: "https://images.unsplash.com/photo-1486218119243-13883505764c?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 20 },
      { type: "ridotto", price: 14 },
      { type: "VIP", price: 32 },
    ],
  },
  {
    title: "Carta, stampa, città",
    description: "Mostra diffusa sulla tradizione tipografica romagnola con visite guidate e micro-talk con designer editoriali.",
    city: "Cesena",
    venueName: "Corte della Biblioteca Malatestiana",
    organizerEmail: "info@associazionesandomenico.it",
    category: "mostra",
    startOffset: 20,
    hour: 17,
    durationHours: 3,
    source: "verified",
    capacity: 350,
    basePrice: 10,
    image: "mostra stampa cesena",
    imageUrl: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 10 },
      { type: "ridotto", price: 6 },
      { type: "gratuito", price: null },
    ],
  },
  {
    title: "Teatro civile — Romagna 2040",
    description: "Nuova drammaturgia tra futuro, clima e territori con incontro finale con gli autori.",
    city: "Cesena",
    venueName: "Corte della Biblioteca Malatestiana",
    organizerEmail: "info@associazionesandomenico.it",
    category: "teatro",
    startOffset: 24,
    hour: 20,
    durationHours: 2.25,
    source: "manual",
    capacity: 300,
    basePrice: 18,
    image: "teatro civile romagna 2040",
    imageUrl: "https://images.unsplash.com/photo-1507924538820-ede94a04019d?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 18 },
      { type: "ridotto", price: 12 },
      { type: "VIP", price: 28 },
    ],
  },
  {
    title: "Vintage Night Market",
    description: "Bancarelle selezionate, DJ set chill e swap corner dedicato a moda second hand e home decor.",
    city: "Cesena",
    venueName: "Piazza del Popolo Cesena",
    organizerEmail: "proloco@forli.it",
    category: "mercato",
    startOffset: 28,
    hour: 18,
    durationHours: 5,
    source: "scraped",
    capacity: 1800,
    basePrice: null,
    image: "mercato vintage cesena",
    imageUrl: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Festa delle associazioni studentesche",
    description: "Expo di associazioni, talk flash, musica live e format per nuovi residenti e studenti internazionali.",
    city: "Cesena",
    venueName: "Piazza del Popolo Cesena",
    organizerEmail: "cultura@comune.forli.fc.it",
    category: "community",
    startOffset: 33,
    hour: 17,
    durationHours: 5,
    source: "manual",
    capacity: 1500,
    basePrice: null,
    image: "festa associazioni studentesche",
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Jazz sotto la Rocca",
    description: "Rassegna jazz con trio residente, ospite internazionale e area wine bar curata da produttori locali.",
    city: "Cesena",
    venueName: "Piazza del Popolo Cesena",
    organizerEmail: "programmazione@romagnalive.it",
    category: "musica",
    startOffset: 39,
    hour: 21,
    durationHours: 3,
    source: "verified",
    capacity: 1200,
    basePrice: 16,
    image: "jazz cesena piazza",
    imageUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 16 },
      { type: "ridotto", price: 11 },
      { type: "VIP", price: 26 },
    ],
  },
  {
    title: "Festival del gelato artigianale",
    description: "Laboratori con maestri gelatieri, tasting pass e area bambini con mini cooking experience.",
    city: "Cesena",
    venueName: "Piazza del Popolo Cesena",
    organizerEmail: "proloco@forli.it",
    category: "food-festival",
    startOffset: 52,
    hour: 16,
    durationHours: 6,
    source: "manual",
    capacity: 1700,
    basePrice: 6,
    image: "festival gelato cesena",
    imageUrl: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 6 },
      { type: "ridotto", price: 4 },
      { type: "gratuito", price: null },
    ],
  },
  {
    title: "Cesena in movimento — family run",
    description: "Passeggiata e corsa leggera di quartiere con medal station per bambini e pacco benessere finale.",
    city: "Cesena",
    venueName: "Piazza del Popolo Cesena",
    organizerEmail: "eventi@rivierasportclub.it",
    category: "sport",
    startOffset: 60,
    hour: 9,
    durationHours: 3.5,
    source: "manual",
    capacity: 950,
    basePrice: null,
    image: "family run cesena",
    imageUrl: "https://images.unsplash.com/photo-1518600506278-4e8ef466b810?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Rassegna illustratori di Romagna",
    description: "Print market, live drawing, portfolio review e corner editoria indipendente per creativi emergenti.",
    city: "Cesena",
    venueName: "Corte della Biblioteca Malatestiana",
    organizerEmail: "info@associazionesandomenico.it",
    category: "arte",
    startOffset: 68,
    hour: 18,
    durationHours: 4,
    source: "scraped",
    capacity: 380,
    basePrice: 10,
    image: "rassegna illustratori romagna",
    imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 10 },
      { type: "ridotto", price: 7 },
      { type: "VIP", price: 18 },
    ],
  },
  {
    title: "Riviera Sunset Beats",
    description: "Live elettronico al tramonto con line-up emergente, cocktail bar e installazioni LED fronte mare.",
    city: "Rimini",
    venueName: "Piazzale Fellini",
    organizerEmail: "programmazione@romagnalive.it",
    category: "musica",
    startOffset: 8,
    hour: 19,
    durationHours: 5,
    featured: true,
    source: "scraped",
    capacity: 3200,
    basePrice: 20,
    image: "sunset beats rimini",
    imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 20 },
      { type: "ridotto", price: 13 },
      { type: "VIP", price: 34 },
    ],
  },
  {
    title: "Fellini sotto le stelle",
    description: "Cinema d'autore all'aperto dedicato a Fellini e alla grande estate romagnola con incontro critico.",
    city: "Rimini",
    venueName: "Arena Castel Sismondo",
    organizerEmail: "info@associazionesandomenico.it",
    category: "cinema",
    startOffset: 13,
    hour: 21,
    durationHours: 2.5,
    source: "verified",
    capacity: 1000,
    basePrice: 14,
    image: "cinema fellini castel sismondo",
    imageUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 14 },
      { type: "ridotto", price: 9 },
      { type: "VIP", price: 24 },
    ],
  },
  {
    title: "Gran festa del pesce azzurro",
    description: "Stand vista mare, showcooking, scuole di cucina pop-up e musica swing sul lungomare.",
    city: "Rimini",
    venueName: "Piazzale Fellini",
    organizerEmail: "proloco@forli.it",
    category: "food-festival",
    startOffset: 19,
    hour: 18,
    durationHours: 6,
    source: "manual",
    capacity: 3600,
    basePrice: null,
    image: "festival pesce azzurro rimini",
    imageUrl: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Rimini Wellness on the Beach",
    description: "Allenamenti di gruppo, yoga al tramonto, mobility clinic e partner village con brand indipendenti.",
    city: "Rimini",
    venueName: "Piazzale Fellini",
    organizerEmail: "eventi@rivierasportclub.it",
    category: "sport",
    startOffset: 25,
    hour: 7,
    durationHours: 7,
    source: "manual",
    capacity: 2800,
    basePrice: null,
    image: "wellness beach rimini",
    imageUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Mercato del mare e artigianato",
    description: "Ceramiche, illustrazioni, piccola manifattura e banchi gourmet in un format pensato per residenti e turisti.",
    city: "Rimini",
    venueName: "Piazzale Fellini",
    organizerEmail: "proloco@forli.it",
    category: "mercato",
    startOffset: 35,
    hour: 17,
    durationHours: 6,
    source: "scraped",
    capacity: 2500,
    basePrice: null,
    image: "mercato mare artigianato",
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Festival di teatro urbano Fellini",
    description: "Performance site-specific, compagnie internazionali e closing act con marching band tra i bastioni.",
    city: "Rimini",
    venueName: "Arena Castel Sismondo",
    organizerEmail: "info@associazionesandomenico.it",
    category: "teatro",
    startOffset: 47,
    hour: 20,
    durationHours: 3,
    source: "verified",
    capacity: 1300,
    basePrice: 22,
    image: "festival teatro urbano rimini",
    imageUrl: "https://images.unsplash.com/photo-1507924538820-ede94a04019d?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 22 },
      { type: "ridotto", price: 15 },
      { type: "VIP", price: 34 },
    ],
  },
  {
    title: "Romagna Comics on Tour",
    description: "Weekend pop dedicato a fumetto, live podcast, cosplay e creator meet-up nella cornice di Castel Sismondo.",
    city: "Rimini",
    venueName: "Arena Castel Sismondo",
    organizerEmail: "programmazione@romagnalive.it",
    category: "festival",
    startOffset: 55,
    hour: 11,
    durationHours: 8,
    source: "manual",
    capacity: 1700,
    basePrice: 18,
    image: "comics tour rimini",
    imageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 18 },
      { type: "ridotto", price: 12 },
      { type: "VIP", price: 28 },
    ],
  },
  {
    title: "Community cleanup & picnic sul mare",
    description: "Mattinata di raccolta condivisa, workshop ambientali e picnic musicale aperto a famiglie e gruppi amici.",
    city: "Rimini",
    venueName: "Piazzale Fellini",
    organizerEmail: "cultura@comune.forli.fc.it",
    category: "community",
    startOffset: 63,
    hour: 9,
    durationHours: 5,
    source: "verified",
    capacity: 900,
    basePrice: null,
    image: "cleanup picnic mare",
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Night skate & urban jam",
    description: "Skate clinic, contest amatoriale e DJ set per una serata outdoor ad alta energia sul waterfront.",
    city: "Rimini",
    venueName: "Piazzale Fellini",
    organizerEmail: "eventi@rivierasportclub.it",
    category: "sport",
    startOffset: 71,
    hour: 19,
    durationHours: 4.5,
    source: "scraped",
    capacity: 1400,
    basePrice: 8,
    image: "night skate urban jam",
    imageUrl: "https://images.unsplash.com/photo-1496128858413-b36217c2ce36?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 8 },
      { type: "ridotto", price: 5 },
      { type: "VIP", price: 16 },
    ],
  },
  {
    title: "Mercato del cinema e delle colonne sonore",
    description: "Vinili, poster, editoria e concerti dedicati alle colonne sonore più iconiche del cinema italiano.",
    city: "Rimini",
    venueName: "Arena Castel Sismondo",
    organizerEmail: "programmazione@romagnalive.it",
    category: "arte",
    startOffset: 79,
    hour: 18,
    durationHours: 5,
    source: "manual",
    capacity: 850,
    basePrice: 11,
    image: "mercato cinema colonne sonore",
    imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 11 },
      { type: "ridotto", price: 7 },
      { type: "gratuito", price: null },
    ],
  },
  {
    title: "Rimini Beach Choir Experience",
    description: "Workshop corale aperto e concerto finale sulla spiaggia urbana, ideale per turisti e residenti.",
    city: "Rimini",
    venueName: "Piazzale Fellini",
    organizerEmail: "cultura@comune.forli.fc.it",
    category: "musica",
    startOffset: 84,
    hour: 18,
    durationHours: 3,
    source: "verified",
    capacity: 1500,
    basePrice: null,
    image: "beach choir experience",
    imageUrl: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
];

const pastEventSeeds: EventSeed[] = [
  {
    title: "Jazz in Corte San Domenico",
    description: "Una serata sold out con ensemble locale, pioggia leggera e un finale diventato virale sui social.",
    city: "Forlì",
    venueName: "Arena San Domenico",
    organizerEmail: "programmazione@romagnalive.it",
    category: "musica",
    startOffset: -24,
    hour: 21,
    durationHours: 3,
    source: "verified",
    capacity: 900,
    basePrice: 14,
    image: "jazz corte san domenico",
    imageUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 14 },
      { type: "ridotto", price: 9 },
      { type: "VIP", price: 24 },
    ],
  },
  {
    title: "Sagra dei sapori del porto",
    description: "Tre giorni di degustazioni e cucina di mare che hanno attirato pubblico da tutta la riviera.",
    city: "Rimini",
    venueName: "Piazzale Fellini",
    organizerEmail: "proloco@forli.it",
    category: "food-festival",
    startOffset: -39,
    hour: 18,
    durationHours: 5,
    source: "scraped",
    capacity: 3200,
    basePrice: null,
    image: "sagra sapori porto",
    imageUrl: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Notte Malatestiana",
    description: "Eventi diffusi, live set e visual art che hanno riattivato il centro di Cesena fino a mezzanotte.",
    city: "Cesena",
    venueName: "Piazza del Popolo Cesena",
    organizerEmail: "cultura@comune.forli.fc.it",
    category: "community",
    startOffset: -52,
    hour: 19,
    durationHours: 5,
    source: "verified",
    capacity: 2100,
    basePrice: null,
    image: "notte malatestiana",
    imageUrl: "https://images.unsplash.com/photo-1464375117522-1311dd7d0f50?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [{ type: "gratuito", price: null }],
  },
  {
    title: "Pedalata delle famiglie",
    description: "Percorso inclusivo tra parchi e centro con ristoro finale, staffette e attività kids molto apprezzate.",
    city: "Forlì",
    venueName: "Piazza Saffi",
    organizerEmail: "eventi@rivierasportclub.it",
    category: "sport",
    startOffset: -14,
    hour: 9,
    durationHours: 4,
    source: "manual",
    capacity: 700,
    basePrice: 5,
    image: "pedalata famiglie",
    imageUrl: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80",
    ticketTiers: [
      { type: "intero", price: 5 },
      { type: "ridotto", price: 3 },
      { type: "gratuito", price: null },
    ],
  },
];

const scrapedSourceSeeds = [
  { name: "ForlìToday Eventi", type: "rss", url: "https://www.forlitoday.it/rss/eventi.xml" },
  { name: "CesenaToday Eventi", type: "rss", url: "https://www.cesenatoday.it/rss/eventi.xml" },
  { name: "RiminiToday Eventi", type: "rss", url: "https://www.riminitoday.it/rss/eventi.xml" },
  { name: "Eventi in Romagna Facebook", type: "social", url: "https://www.facebook.com/eventiinromagna" },
  { name: "RomagnaLive Instagram", type: "social", url: "https://www.instagram.com/romagnalive" },
  { name: "Agenda Cultura Emilia-Romagna", type: "web", url: "https://cultura.regione.emilia-romagna.it/agenda" },
];

const eventRequestSeeds: Array<{
  title: string;
  category: string;
  description: string;
  upvotes: number;
  pledgeTarget: number;
  pledgeDays: number;
  requester: string;
  fulfilledBy?: string;
  pledges: Array<[string, number, string]>;
}> = [
  {
    title: "Festival internazionale di street dance a Forlì",
    category: "danza",
    description: "Richiesta per un grande format urbano con battle, workshop e showcase nel centro città.",
    upvotes: 48,
    pledgeTarget: 2500,
    pledgeDays: 35,
    requester: "tommaso.mancini@piazzaviva.it",
    pledges: [
      ["tommaso.mancini@piazzaviva.it", 90, "Vorrei un weekend che attiri crew da tutta la Romagna."],
      ["serena.marini@piazzaviva.it", 45, "Ottimo per studenti e pubblico giovane."],
      ["federico.neri@piazzaviva.it", 60, "Potrebbe far crescere la scena urban locale."],
    ],
  },
  {
    title: "Mercato vintage mensile in centro a Cesena",
    category: "mercato",
    description: "Domanda costante per un format serale fisso con vintage curato, DJ set e food corner.",
    upvotes: 34,
    pledgeTarget: 800,
    pledgeDays: 20,
    requester: "martina.bellini@piazzaviva.it",
    fulfilledBy: "Vintage Night Market",
    pledges: [
      ["martina.bellini@piazzaviva.it", 25, "Lo frequenterei ogni mese."],
      ["davide.ricci@piazzaviva.it", 30, "Perfetto per uscire con amici il sabato sera."],
    ],
  },
  {
    title: "Concerto indie sulla spiaggia di Rimini",
    category: "musica",
    description: "Richiesta di un evento pop-up con line-up italiana emergente e accesso facilitato per under 30.",
    upvotes: 51,
    pledgeTarget: 3200,
    pledgeDays: 40,
    requester: "federico.neri@piazzaviva.it",
    fulfilledBy: "Riviera Sunset Beats",
    pledges: [
      ["federico.neri@piazzaviva.it", 80, "Serve un evento iconico per chi resta in Romagna d'estate."],
      ["serena.marini@piazzaviva.it", 50, "Porterei il mio gruppo Erasmus."],
      ["beatrice.zani@piazzaviva.it", 40, "Ottimo mix tra musica e vista mare."],
    ],
  },
  {
    title: "Laboratorio di teatro per adolescenti",
    category: "teatro",
    description: "Percorso di più incontri con restituzione finale aperta alle famiglie e docenti.",
    upvotes: 22,
    pledgeTarget: 1200,
    pledgeDays: 28,
    requester: "laura.costa@piazzaviva.it",
    pledges: [
      ["laura.costa@piazzaviva.it", 35, "Manca un'offerta stabile per la fascia 13-17 anni."],
      ["chiara.rinaldi@piazzaviva.it", 40, "Potrebbe costruire nuovo pubblico per il teatro."],
    ],
  },
  {
    title: "Grande festival del fumetto a Forlì",
    category: "festival",
    description: "Una richiesta nata dai community creator per rendere Forlì tappa fissa della scena comics locale.",
    upvotes: 43,
    pledgeTarget: 1800,
    pledgeDays: 25,
    requester: "federico.neri@piazzaviva.it",
    fulfilledBy: "Forlì Comics & Games Expo",
    pledges: [
      ["federico.neri@piazzaviva.it", 55, "C'è già una community pronta a partecipare."],
      ["martina.bellini@piazzaviva.it", 20, "Aggiungerei anche laboratori e market illustratori."],
    ],
  },
  {
    title: "Sunset yoga settimanale sul mare",
    category: "wellness",
    description: "Una serie continuativa a Rimini per residenti e turisti, con ticket accessibile e reminder push.",
    upvotes: 29,
    pledgeTarget: 950,
    pledgeDays: 18,
    requester: "giulia.santini@piazzaviva.it",
    pledges: [
      ["giulia.santini@piazzaviva.it", 30, "Perfetto per far tornare le persone ogni settimana."],
      ["luca.valentini@piazzaviva.it", 25, "Benessere e community funzionano sempre meglio insieme."],
      ["alessia.giordani@piazzaviva.it", 15, "Molto interessante se resta gratuito per studenti."],
    ],
  },
] as const;

async function seed() {
  console.log("🌱 Seeding Piazza Viva demo database...\n");

  const modelsToClear = [
    "eventMemory",
    "eventPledge",
    "socialSignal",
    "follow",
    "funnelEvent",
    "eventReport",
    "organizerVerification",
    "waitlist",
    "eventPhoto",
    "comment",
    "pushSubscription",
    "notification",
    "notificationPreference",
    "recommendation",
    "eventView",
    "ticket",
    "eventAttendance",
    "payout",
    "eventRequest",
    "event",
    "venue",
    "scrapedSource",
    "city",
    "job",
    "session",
    "user",
  ] as const;

  for (const modelName of modelsToClear) {
    const model = (prisma as unknown as Record<string, { deleteMany: () => Promise<unknown> }>)[modelName];
    if (model?.deleteMany) {
      await model.deleteMany();
    }
  }

  const rand = seededRandom(20250518);
  const admin = await prisma.user.create({
    data: {
      email: adminSeed.email,
      name: adminSeed.name,
      passwordHash: hashPassword(DEFAULT_PASSWORD),
      bio: adminSeed.bio,
      role: "admin",
      verificationTier: "featured_partner",
      stripeOnboarded: true,
      onboardingStep: 5,
      calendarToken: "calendar-admin-piazzaviva",
      interests: "ops,trust,quality",
    },
  });

  const cityMap = new Map<string, { id: string; name: string }>();
  for (const city of citySeeds) {
    const created = await prisma.city.create({ data: city });
    cityMap.set(created.name, created);
  }
  console.log(`✓ ${cityMap.size} cities created`);

  const organizerMap = new Map<string, { id: string; name: string }>();
  for (const organizer of organizerSeeds) {
    const created = await prisma.user.create({
      data: {
        email: organizer.email,
        name: organizer.name,
        passwordHash: hashPassword(DEFAULT_PASSWORD),
        bio: organizer.bio,
        interests: organizer.interests.join(","),
        role: "organizer",
        verificationTier: organizer.verificationTier,
        stripeAccountId: organizer.stripeAccountId,
        stripeOnboarded: true,
        commissionRate: organizer.commissionRate,
        calendarToken: organizer.calendarToken,
        onboardingStep: 5,
      },
    });

    organizerMap.set(created.email, { id: created.id, name: created.name ?? organizer.name });

    await prisma.organizerVerification.create({
      data: {
        userId: created.id,
        documentType: organizer.name === "Comune di Forlì" ? "municipal_letter" : organizer.name.includes("Pro Loco") ? "association" : "partita_iva",
        documentUrl: `https://demo.piazzaviva.it/kyc/${slugify(organizer.name)}.pdf`,
        status: "approved",
        tier: organizer.verificationTier,
        reviewedById: admin.id,
        reviewedAt: new Date(),
        reviewNotes: `Profilo demo verificato per pitch deck: ${organizer.name}`,
      },
    });
  }
  console.log(`✓ ${organizerMap.size} organizers created`);

  const attendeeMap = new Map<string, { id: string; email: string; name: string }>();
  for (const [email, name, bio, interests] of attendeeSeeds) {
    const created = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: hashPassword(DEFAULT_PASSWORD),
        bio,
        interests: interests.join(","),
        role: "user",
        verificationTier: "unverified",
        onboardingStep: 3,
        viewCount: Math.floor(rand() * 40),
      },
    });
    attendeeMap.set(email, { id: created.id, email: created.email, name: created.name ?? name });
  }
  console.log(`✓ ${attendeeMap.size + 1} community users created`);

  const venueMap = new Map<string, { id: string; name: string; city: string; latitude: number; longitude: number; capacity: number; photo: string }>();
  for (const venue of venueSeeds) {
    const claimedBy = organizerMap.get(venue.claimBy);
    const created = await prisma.venue.create({
      data: {
        name: venue.name,
        slug: slugify(venue.name),
        address: venue.address,
        city: venue.city,
        latitude: venue.latitude,
        longitude: venue.longitude,
        capacity: venue.capacity,
        description: venue.description,
        accessibility: json({ wheelchair: true, parking: true, nearBus: true, familyRestrooms: venue.capacity > 800 }),
        photos: json(venue.photos),
        rating: Number((4.1 + rand() * 0.8).toFixed(1)),
        claimedById: claimedBy?.id,
        claimStatus: "approved",
        vibes: json(venue.vibes),
        avgConversionRate: Number((0.08 + rand() * 0.11).toFixed(2)),
        avgTicketPrice: Number((8 + rand() * 18).toFixed(2)),
        successRate: Number((0.72 + rand() * 0.18).toFixed(2)),
        availability: json({ mon: "18:00-22:00", tue: "18:00-22:00", wed: "18:00-23:00", thu: "18:00-23:00", fri: "10:00-23:30", sat: "09:00-23:30", sun: "09:00-22:00" }),
        preferredCategories: venue.preferredCategories.join(","),
      },
    });

    venueMap.set(venue.name, {
      id: created.id,
      name: created.name,
      city: created.city,
      latitude: created.latitude,
      longitude: created.longitude,
      capacity: created.capacity ?? venue.capacity,
      photo: venue.photos[0],
    });
  }
  console.log(`✓ ${venueMap.size} venues created`);

  const sourceMap = new Map<string, { id: string }>();
  for (const source of scrapedSourceSeeds) {
    const created = await prisma.scrapedSource.create({
      data: {
        ...source,
        enabled: true,
        lastScraped: new Date(Date.now() - Math.floor(rand() * 36) * 60 * 60 * 1000),
      },
    });
    sourceMap.set(source.name, created);
  }
  console.log(`✓ ${sourceMap.size} import sources created`);

  const eventRecords: Array<{ event: { id: string; title: string; startDate: Date; city: string; category: string; organizerId: string; venueId: string; venueName: string }; tiers: TicketTierSeed[]; past: boolean }> = [];
  for (const seedEvent of [...futureEventSeeds, ...pastEventSeeds]) {
    const venue = venueMap.get(seedEvent.venueName);
    const organizer = organizerMap.get(seedEvent.organizerEmail);
    if (!venue || !organizer) continue;

    const { start, end } = addDays(seedEvent.startOffset, seedEvent.hour, seedEvent.minute ?? 0, seedEvent.durationHours ?? 2.5);
    const event = await prisma.event.create({
      data: {
        title: seedEvent.title,
        description: seedEvent.description,
        startDate: start,
        endDate: end,
        venue: venue.name,
        address: venueSeeds.find((entry) => entry.name === seedEvent.venueName)?.address ?? venue.name,
        city: seedEvent.city,
        category: seedEvent.category,
        organizer: organizer.name ?? "",
        organizerInfo: `${organizer.name} · ${organizerSeeds.find((entry) => entry.email === seedEvent.organizerEmail)?.bio ?? "Programmazione demo Piazza Viva"}`,
        price: seedEvent.basePrice ?? null,
        image: seedEvent.image,
        imageUrl: seedEvent.imageUrl,
        featured: seedEvent.featured ?? false,
        latitude: venue.latitude,
        longitude: venue.longitude,
        status: "published",
        source: seedEvent.source ?? "manual",
        capacity: Math.min(seedEvent.capacity ?? venue.capacity, venue.capacity),
        organizerId: organizer.id,
        venueId: venue.id,
      },
    });

    eventRecords.push({
      event: {
        id: event.id,
        title: event.title,
        startDate: event.startDate,
        city: event.city,
        category: event.category,
        organizerId: organizer.id,
        venueId: venue.id,
        venueName: venue.name,
      },
      tiers: seedEvent.ticketTiers,
      past: seedEvent.startOffset < 0,
    });
  }
  console.log(`✓ ${eventRecords.length} events created (${futureEventSeeds.length} future + ${pastEventSeeds.length} past)`);

  const attendeeList = [...attendeeMap.values()];
  let attendanceCount = 0;
  for (const [index, attendee] of attendeeList.entries()) {
    const rotations = [index % 8, (index + 3) % 12, (index + 5) % 16, (index + 7) % 20, (index + 9) % 24];
    const uniqueIndexes = [...new Set(rotations)];
    for (const targetIndex of uniqueIndexes) {
      const target = eventRecords[targetIndex];
      if (!target || target.past) continue;
      await prisma.eventAttendance.create({
        data: {
          userId: attendee.id,
          eventId: target.event.id,
          type: targetIndex % 3 === 0 ? "interested" : "going",
          visible: targetIndex % 2 === 0,
          groupSize: targetIndex % 5 === 0 ? 2 : 1,
          createdAt: new Date(target.event.startDate.getTime() - (7 + targetIndex) * 60 * 60 * 1000),
        },
      });
      attendanceCount += 1;
    }
  }
  console.log(`✓ ${attendanceCount} attendances / RSVPs created`);

  let ticketCount = 0;
  for (const [eventIndex, record] of eventRecords.entries()) {
    const relevantUsers = attendeeList.slice(eventIndex % attendeeList.length).concat(attendeeList.slice(0, eventIndex % attendeeList.length));
    const tiers = record.tiers;
    for (const [tierIndex, tier] of tiers.entries()) {
      const attendee = relevantUsers[tierIndex % relevantUsers.length];
      await prisma.ticket.create({
        data: {
          eventId: record.event.id,
          userId: attendee.id,
          name: attendee.name ?? attendee.email,
          email: attendee.email,
          type: tier.type,
          qrCode: `${slugify(record.event.title)}-${tier.type.toLowerCase()}-${ticketCount + 1}-${crypto.randomBytes(4).toString("hex")}`,
          status: record.past ? "used" : tier.price === null ? "active" : tierIndex === 2 ? "pending_payment" : "active",
          price: tier.price,
          checkedIn: record.past,
          checkedAt: record.past ? new Date(record.event.startDate.getTime() + 45 * 60 * 1000) : null,
          createdAt: new Date(record.event.startDate.getTime() - (12 + tierIndex) * 60 * 60 * 1000),
        },
      });
      ticketCount += 1;
    }
  }
  console.log(`✓ ${ticketCount} ticket records created with intero/ridotto/VIP/gratuito tiers`);

  let viewCount = 0;
  let funnelCount = 0;
  for (const [index, record] of eventRecords.entries()) {
    const featuredBoost = index % 4 === 0 ? 6 : 3;
    for (let i = 0; i < featuredBoost; i += 1) {
      const sessionId = `pv-session-${index}-${i}`;
      await prisma.eventView.create({
        data: {
          eventId: record.event.id,
          source: pick(["instagram", "whatsapp", "direct", "organic", "telegram"], rand),
          utmSource: pick(["instagram", "newsletter", "whatsapp", "discover"], rand),
          utmMedium: pick(["social", "push", "organic"], rand),
          utmCampaign: record.event.city.toLowerCase(),
          referrer: index % 2 === 0 ? "https://piazzaviva.it/home" : "https://instagram.com/romagnalive",
          action: pick(["impression", "detail_view", "rsvp_intent", "ticket_start"], rand),
          sessionId,
          createdAt: new Date(record.event.startDate.getTime() - (48 - i * 3) * 60 * 60 * 1000),
        },
      });
      await prisma.funnelEvent.create({
        data: {
          eventId: record.event.id,
          sessionId,
          action: i % 2 === 0 ? "detail_view" : "ticket_start",
          channel: i % 3 === 0 ? "organic" : i % 3 === 1 ? "whatsapp" : "email",
          userId: attendeeList[(index + i) % attendeeList.length]?.id,
          metadata: json({ city: record.event.city, category: record.event.category, seed: true }),
          createdAt: new Date(record.event.startDate.getTime() - (40 - i * 2) * 60 * 60 * 1000),
        },
      });
      viewCount += 1;
      funnelCount += 1;
    }
  }
  console.log(`✓ ${viewCount} event views and ${funnelCount} funnel events created`);

  const pastEvents = eventRecords.filter((record) => record.past);
  const commentTemplates = [
    "Organizzazione super fluida, ingresso rapido e atmosfera bellissima.",
    "Ci tornerei: pubblico misto, programma curato e ottima energia fino alla fine.",
    "Bellissimo vedere così tante persone in città per un evento davvero ben pensato.",
    "Servizio food migliorabile, ma il contenuto artistico era di altissimo livello.",
    "Mia figlia si è divertita tantissimo e noi abbiamo apprezzato la logistica family-friendly.",
    "Uno di quegli eventi che fanno venire voglia di seguirne subito un altro su Piazza Viva.",
  ];
  const replyTemplates = [
    "Grazie! Stiamo già lavorando alla prossima edizione con più posti a sedere.",
    "Commento prezioso: abbiamo raccolto il feedback per migliorare l'accoglienza.",
    "Che bello leggerti, la community è stata parte fondamentale del successo della serata.",
  ];
  let commentCount = 0;
  let photoCount = 0;
  for (const [index, record] of pastEvents.entries()) {
    const memoryHighlights: string[] = [];
    for (let i = 0; i < 3; i += 1) {
      const commenter = attendeeList[(index * 3 + i) % attendeeList.length];
      const comment = await prisma.comment.create({
        data: {
          eventId: record.event.id,
          userId: commenter.id,
          text: commentTemplates[(index + i) % commentTemplates.length],
          createdAt: new Date(record.event.startDate.getTime() + (i + 1) * 20 * 60 * 1000),
        },
      });
      commentCount += 1;
      memoryHighlights.push(comment.text);

      if (i === 1) {
        await prisma.comment.create({
          data: {
            eventId: record.event.id,
            userId: attendeeList[(index + 6) % attendeeList.length].id,
            text: replyTemplates[index % replyTemplates.length],
            parentId: comment.id,
            createdAt: new Date(record.event.startDate.getTime() + (i + 2) * 25 * 60 * 1000),
          },
        });
        commentCount += 1;
      }
    }

    const photoUsers = attendeeList.slice(index, index + 3);
    for (const [photoIndex, user] of photoUsers.entries()) {
      await prisma.eventPhoto.create({
        data: {
          eventId: record.event.id,
          userId: user.id,
          imageUrl: venueMap.get(record.event.venueName)?.photo ?? venueSeeds[index % venueSeeds.length].photos[0],
          caption: [
            "Il momento del gran finale visto dalla seconda fila.",
            "Luce perfetta e tanta energia in platea.",
            "Uno scatto che racconta bene la community dell'evento.",
          ][photoIndex % 3],
          createdAt: new Date(record.event.startDate.getTime() + (photoIndex + 1) * 30 * 60 * 1000),
        },
      });
      photoCount += 1;
    }

    await prisma.eventMemory.create({
      data: {
        eventId: record.event.id,
        summary: `Evento demo archiviato con ottimo sentiment: ${record.event.title} ha generato conversazioni positive e un forte passaparola locale.`,
        photoHighlights: json(["platea piena", "momento finale", "interazione community"]),
        attendeeCount: 160 + index * 85,
        checkInRate: Number((0.74 + index * 0.05).toFixed(2)),
        keyMoments: json(memoryHighlights),
      },
    });
  }
  console.log(`✓ ${commentCount} comments/reviews and ${photoCount} attendee photos created on past events`);

  const socialSources = [...sourceMap.values()];
  let socialSignalsCount = 0;
  for (const [index, record] of eventRecords.entries()) {
    if (index >= 18) break;
    const likes = 120 + index * 37;
    const shares = 18 + index * 5;
    const saves = 20 + index * 4;
    const source = socialSources[index % socialSources.length];
    await prisma.socialSignal.create({
      data: {
        sourceId: source.id,
        platform: ["instagram", "facebook", "telegram", "tiktok"][index % 4],
        channelName: ["romagnalive", "eventiinromagna", "discoverforli", "riminicitylife"][index % 4],
        signalText: `${record.event.title} ha raccolto ${likes} like, ${shares} condivisioni e ${saves} salvataggi nelle ultime 24 ore.`,
        sourceUrl: `https://social.demo/${slugify(record.event.title)}`,
        confidence: Number((0.74 + (index % 5) * 0.05).toFixed(2)),
        extractedEventData: json({ likes, shares, saves, city: record.event.city, category: record.event.category }),
        status: index % 3 === 0 ? "reviewed" : "drafted",
        eventId: record.event.id,
        createdAt: new Date(record.event.startDate.getTime() - (72 - index) * 60 * 60 * 1000),
      },
    });
    socialSignalsCount += 1;
  }
  console.log(`✓ ${socialSignalsCount} social signals with likes/shares created`);

  let preferenceCount = 0;
  let notificationCount = 0;
  let pushCount = 0;
  for (const [index, attendee] of attendeeList.entries()) {
    for (const [channel, category, enabled, frequency] of [
      ["email", "events", true, "daily"],
      ["push", "reminders", index % 2 === 0, "instant"],
      ["in_app", "social", true, index % 3 === 0 ? "instant" : "weekly"],
    ] as const) {
      await prisma.notificationPreference.create({
        data: {
          userId: attendee.id,
          channel,
          category,
          enabled,
          frequency,
        },
      });
      preferenceCount += 1;
    }

    if (index % 2 === 0) {
      await prisma.pushSubscription.create({
        data: {
          userId: attendee.id,
          endpoint: `https://push.demo.piazzaviva.it/subscriptions/${slugify(attendee.email)}`,
          p256dh: crypto.randomBytes(16).toString("hex"),
          auth: crypto.randomBytes(8).toString("hex"),
        },
      });
      pushCount += 1;
    }

    for (const [type, channel] of [
      ["event_reminder", index % 2 === 0 ? "push" : "in_app"],
      ["new_event", "email"],
    ] as const) {
      await prisma.notification.create({
        data: {
          userId: attendee.id,
          type,
          title: type === "event_reminder" ? "Promemoria evento salvato" : "Nuovo evento consigliato vicino a te",
          body:
            type === "event_reminder"
              ? `${futureEventSeeds[index % futureEventSeeds.length].title} inizia presto: controlla ticket, percorso e orari.`
              : `${futureEventSeeds[(index + 4) % futureEventSeeds.length].title} corrisponde ai tuoi interessi locali.`,
          data: json({ eventTitle: futureEventSeeds[index % futureEventSeeds.length].title, city: futureEventSeeds[index % futureEventSeeds.length].city }),
          read: index % 4 === 0,
          channel,
          sentAt: new Date(Date.now() - index * 60 * 60 * 1000),
          createdAt: new Date(Date.now() - (index + 2) * 60 * 60 * 1000),
        },
      });
      notificationCount += 1;
    }
  }
  console.log(`✓ ${preferenceCount} notification preferences, ${notificationCount} notifications and ${pushCount} push subscriptions created`);

  let followCount = 0;
  for (const [index, attendee] of attendeeList.entries()) {
    const followedOrganizers = [
      organizerSeeds[index % organizerSeeds.length].email,
      organizerSeeds[(index + 2) % organizerSeeds.length].email,
    ];
    for (const organizerEmail of followedOrganizers) {
      const organizer = organizerMap.get(organizerEmail);
      if (!organizer) continue;
      await prisma.follow.create({
        data: {
          followerId: attendee.id,
          targetType: "organizer",
          targetId: organizer.id,
          createdAt: new Date(Date.now() - (index + 1) * 24 * 60 * 60 * 1000),
        },
      });
      followCount += 1;
    }
  }
  console.log(`✓ ${followCount} follow relationships created`);

  let recommendationCount = 0;
  for (const [index, attendee] of attendeeList.entries()) {
    const recommendedEvents = [eventRecords[(index + 1) % futureEventSeeds.length], eventRecords[(index + 7) % futureEventSeeds.length]];
    for (const [offset, candidate] of recommendedEvents.entries()) {
      await prisma.recommendation.create({
        data: {
          userId: attendee.id,
          eventId: candidate.event.id,
          score: Number((0.77 - offset * 0.08 + (index % 4) * 0.03).toFixed(2)),
          reason: offset === 0 ? `Perché segui ${organizerSeeds[(index + 1) % organizerSeeds.length].name} e hai interesse per ${candidate.event.category}` : `Consigliato per prossimità a ${candidate.event.city} e segnali social in crescita`,
          createdAt: new Date(Date.now() - index * 30 * 60 * 1000),
        },
      });
      recommendationCount += 1;
    }
  }
  console.log(`✓ ${recommendationCount} recommendations created`);

  let requestCount = 0;
  let pledgeCount = 0;
  for (const requestSeed of eventRequestSeeds) {
    const requester = attendeeMap.get(requestSeed.requester);
    if (!requester) continue;
    const fulfilledEventId = requestSeed.fulfilledBy ? eventRecords.find((record) => record.event.title === requestSeed.fulfilledBy)?.event.id : undefined;
    const pledgeCurrent = requestSeed.pledges.reduce((sum, [, amount]) => sum + amount, 0);
    const createdRequest = await prisma.eventRequest.create({
      data: {
        userId: requester.id,
        category: requestSeed.category,
        title: requestSeed.title,
        description: requestSeed.description,
        upvotes: requestSeed.upvotes,
        status: fulfilledEventId ? "fulfilled" : "open",
        pledgeTarget: requestSeed.pledgeTarget,
        pledgeCurrent,
        pledgeDeadline: new Date(Date.now() + requestSeed.pledgeDays * 24 * 60 * 60 * 1000),
        fulfilledByEventId: fulfilledEventId,
        createdAt: new Date(Date.now() - (14 - requestCount) * 24 * 60 * 60 * 1000),
      },
    });
    requestCount += 1;

    for (const [email, amount, note] of requestSeed.pledges) {
      const supporter = attendeeMap.get(email);
      if (!supporter) continue;
      await prisma.eventPledge.create({
        data: {
          requestId: createdRequest.id,
          userId: supporter.id,
          amount,
          status: fulfilledEventId ? "released" : "held",
          note,
          releasedAt: fulfilledEventId ? new Date() : null,
        },
      });
      pledgeCount += 1;
    }
  }
  console.log(`✓ ${requestCount} event requests and ${pledgeCount} pledges created`);

  const waitlistEvents = eventRecords.filter((record) => !record.past && (record.event.title.includes("Otello") || record.event.title.includes("Indie") || record.event.title.includes("teatro urbano")));
  let waitlistCount = 0;
  for (const [index, record] of waitlistEvents.entries()) {
    const interestedUsers = attendeeList.slice(index * 2, index * 2 + 3);
    for (const [positionIndex, attendee] of interestedUsers.entries()) {
      if (!attendee) continue;
      await prisma.waitlist.create({
        data: {
          userId: attendee.id,
          eventId: record.event.id,
          position: positionIndex + 1,
          notified: positionIndex === 0,
          expiresAt: new Date(record.event.startDate.getTime() - (24 - positionIndex * 3) * 60 * 60 * 1000),
        },
      });
      waitlistCount += 1;
    }
  }
  console.log(`✓ ${waitlistCount} waitlist entries created`);

  console.log("\n🎉 Piazza Viva demo seed complete!");
}

seed()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
