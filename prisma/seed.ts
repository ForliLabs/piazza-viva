// Seed script: populate DB with realistic Forlì events, venues, organizers
// Usage: npx tsx prisma/seed.ts

import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import path from "path";
import crypto from "crypto";

const dbPath = path.resolve(process.cwd(), "prisma/dev.db");
const adapter = new PrismaLibSql({
  url: process.env.TURSO_DATABASE_URL || `file:${dbPath}`,
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
});
const prisma = new PrismaClient({ adapter });

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function randomDate(daysAhead: number): Date {
  const now = new Date();
  const offset = Math.floor(Math.random() * daysAhead) + 1;
  now.setDate(now.getDate() + offset);
  now.setHours(Math.floor(Math.random() * 10) + 16, [0, 30][Math.floor(Math.random() * 2)], 0, 0);
  return now;
}

async function seed() {
  console.log("🌱 Seeding PiazzaViva database...\n");

  // ── Organizers ───────────────────────────────────────────────────────
  const organizers = [
    { email: "cultura@comune.forli.fc.it", name: "Comune di Forlì — Cultura", role: "organizer", tier: "municipal_partner" },
    { email: "info@areasissiweb.it", name: "Areà Sissi", role: "organizer", tier: "verified" },
    { email: "eventi@campus.unibo.it", name: "Campus Forlì — UniBO", role: "organizer", tier: "verified" },
    { email: "info@fieraforli.it", name: "Fiera di Forlì", role: "organizer", tier: "featured_partner" },
    { email: "proloco@forli.it", name: "Pro Loco Forlì", role: "organizer", tier: "verified" },
    { email: "admin@piazzaviva.it", name: "Admin PiazzaViva", role: "admin", tier: "featured_partner" },
  ];

  const orgUsers = [];
  for (const org of organizers) {
    const user = await prisma.user.upsert({
      where: { email: org.email },
      update: {},
      create: {
        email: org.email,
        name: org.name,
        passwordHash: hashPassword("piazzaviva2025"),
        role: org.role,
        verificationTier: org.tier,
        stripeOnboarded: true,
        onboardingStep: 5,
      },
    });
    orgUsers.push(user);
  }
  console.log(`✓ ${orgUsers.length} organizers created`);

  // ── Venues ───────────────────────────────────────────────────────────
  const venues = [
    { name: "Piazza Saffi", address: "Piazza Aurelio Saffi", lat: 44.2225, lng: 12.0407, capacity: 5000, desc: "La piazza principale di Forlì, cuore della città." },
    { name: "San Domenico", address: "Piazza Guido da Montefeltro 12", lat: 44.2218, lng: 12.0415, capacity: 800, desc: "Musei San Domenico — complesso museale di rilievo nazionale." },
    { name: "Teatro Diego Fabbri", address: "Corso Giuseppe Garibaldi 6", lat: 44.2231, lng: 12.0420, capacity: 750, desc: "Il principale teatro di Forlì, stagione lirica e prosa." },
    { name: "Campus Universitario", address: "Viale Corridoni 20", lat: 44.2180, lng: 12.0490, capacity: 300, desc: "Campus dell'Università di Bologna — sede di Forlì." },
    { name: "Rocca di Ravaldino", address: "Via Ravaldino 1", lat: 44.2192, lng: 12.0385, capacity: 400, desc: "Fortezza storica del XV secolo, ospita mostre e eventi estivi." },
    { name: "Foro Boario", address: "Viale della Libertà 4", lat: 44.2200, lng: 12.0350, capacity: 2000, desc: "Complesso fieristico e congressuale." },
    { name: "Parco Urbano Franco Agosto", address: "Via Ugo Bassi", lat: 44.2175, lng: 12.0455, capacity: 1500, desc: "Il parco principale di Forlì, eventi all'aperto e concerti estivi." },
    { name: "Arena San Domenico", address: "Piazza Guido da Montefeltro", lat: 44.2217, lng: 12.0413, capacity: 1200, desc: "Arena estiva per cinema e spettacoli all'aperto." },
    { name: "Ex-Deposito ATR", address: "Via Ugo Bassi 16", lat: 44.2185, lng: 12.0440, capacity: 500, desc: "Spazio culturale ricavato dall'ex deposito autobus." },
    { name: "Sala Albertini", address: "Corso della Repubblica 72", lat: 44.2228, lng: 12.0430, capacity: 200, desc: "Sala conferenze nel cuore del centro storico." },
    { name: "Circolo Aurora", address: "Via Regnoli 38", lat: 44.2210, lng: 12.0395, capacity: 250, desc: "Circolo ARCI, concerti e serate a tema." },
    { name: "Bar Giardino", address: "Piazzale della Vittoria 15", lat: 44.2238, lng: 12.0380, capacity: 100, desc: "Cocktail bar con giardino, aperitivi e DJ set." },
    { name: "Chiesa di San Mercuriale", address: "Piazza Saffi", lat: 44.2226, lng: 12.0405, capacity: 400, desc: "Basilica romanica con il celebre campanile, concerti sacri." },
    { name: "Palazzetto dello Sport", address: "Via Punta di Ferro 2", lat: 44.2150, lng: 12.0320, capacity: 3000, desc: "Impianto sportivo per eventi e partite." },
    { name: "Osteria del Teatro", address: "Corso Garibaldi 11", lat: 44.2233, lng: 12.0418, capacity: 80, desc: "Osteria tipica romagnola, serate a tema enogastronomico." },
  ];

  const createdVenues = [];
  for (const v of venues) {
    const slug = v.name.toLowerCase().replace(/[àáâäã]/g, "a").replace(/[èéêë]/g, "e")
      .replace(/[ìíîï]/g, "i").replace(/[òóôöõ]/g, "o").replace(/[ùúûü]/g, "u")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const venue = await prisma.venue.upsert({
      where: { slug },
      update: {},
      create: {
        name: v.name,
        slug,
        address: v.address,
        city: "Forlì",
        latitude: v.lat,
        longitude: v.lng,
        capacity: v.capacity,
        description: v.desc,
        claimStatus: "approved",
      },
    });
    createdVenues.push(venue);
  }
  console.log(`✓ ${createdVenues.length} venues created`);

  // ── Events ───────────────────────────────────────────────────────────
  const events = [
    { title: "Concerto Estivo in Piazza Saffi", desc: "Grande concerto all'aperto con artisti locali e regionali. Ingresso libero.", venue: 0, org: 0, cat: "musica", price: null },
    { title: "Mostra 'Luce e Ombra' ai Musei San Domenico", desc: "Esposizione d'arte contemporanea con opere di artisti romagnoli. Percorso guidato disponibile.", venue: 1, org: 0, cat: "cultura", price: 12 },
    { title: "Sagra della Piadina Romagnola", desc: "La vera piadina romagnola: degustazioni, stand gastronomici, musica folkloristica. Non perdere il concorso 'Chi la fa più buona!'", venue: 2, org: 4, cat: "cibo", price: 5 },
    { title: "Hackathon Campus Forlì", desc: "48 ore di coding collaborativo per studenti universitari. Tema: smart city e sostenibilità. Premi per i primi 3 team.", venue: 3, org: 2, cat: "universita", price: null },
    { title: "Visita Guidata alla Rocca di Ravaldino", desc: "Scopri la storia della fortezza di Caterina Sforza. Tour guidato con rievocazione storica.", venue: 4, org: 0, cat: "tradizione", price: 8 },
    { title: "Fiera del Libro di Forlì", desc: "Oltre 50 editori, presentazioni, workshop di scrittura creativa e area bambini.", venue: 5, org: 3, cat: "cultura", price: null },
    { title: "Cinema all'Aperto — Arena San Domenico", desc: "Rassegna cinematografica estiva. Questa settimana: cinema italiano d'autore.", venue: 7, org: 0, cat: "famiglia", price: 6 },
    { title: "Torneo di Padel Città di Forlì", desc: "Torneo open di padel con categorie amatoriale e avanzata. Iscrizioni entro venerdì.", venue: 13, org: 4, cat: "sport", price: 15 },
    { title: "Aperitivo Letterario al Bar Giardino", desc: "Presentazione del libro 'Forlì Nascosta' con l'autore. Aperitivo incluso nel prezzo.", venue: 11, org: 4, cat: "social", price: 10 },
    { title: "DJ Set al Circolo Aurora", desc: "Serata house/techno con DJ residenti. Ingresso con tessera ARCI.", venue: 10, org: 4, cat: "musica", price: 5 },
    { title: "Laboratorio di Ceramica per Bambini", desc: "Attività creativa per bambini dai 5 ai 12 anni. Materiali inclusi.", venue: 8, org: 0, cat: "famiglia", price: 8 },
    { title: "Conferenza: Il Futuro delle Città Medie", desc: "Tavola rotonda con urbanisti, amministratori e ricercatori. Focus su Forlì come modello.", venue: 9, org: 2, cat: "universita", price: null },
    { title: "Mercato Contadino del Sabato", desc: "Prodotti a km 0 direttamente dai produttori della Romagna. Frutta, verdura, formaggi, salumi.", venue: 0, org: 4, cat: "cibo", price: null },
    { title: "Concerto di Musica Sacra", desc: "Il coro della Cattedrale esegue brani di Palestrina e Bach nella suggestiva Basilica.", venue: 12, org: 0, cat: "musica", price: null },
    { title: "Yoga nel Parco", desc: "Sessione di yoga all'aperto per tutti i livelli. Porta il tuo tappetino!", venue: 6, org: 4, cat: "sport", price: null },
    { title: "Festival Internazionale del Cortometraggio", desc: "Proiezioni, workshop e masterclass con registi internazionali. 5 giorni di cinema indipendente.", venue: 2, org: 3, cat: "cultura", price: 20 },
    { title: "Notte Bianca di Forlì", desc: "Negozi aperti fino a tardi, musica in strada, artisti di strada, food truck e animazione.", venue: 0, org: 0, cat: "social", price: null },
    { title: "Corsa dei 4 Rioni", desc: "Corsa podistica non competitiva attraverso i 4 rioni storici di Forlì. 7km di percorso.", venue: 0, org: 4, cat: "sport", price: 10 },
    { title: "Workshop: Introduzione all'AI Generativa", desc: "Workshop pratico per studenti e professionisti. Utilizzo di ChatGPT, Midjourney e strumenti AI.", venue: 3, org: 2, cat: "universita", price: null },
    { title: "Degustazione Sangiovese", desc: "5 cantine romagnole presentano i loro migliori Sangiovese. Abbinamento con prodotti locali.", venue: 14, org: 4, cat: "cibo", price: 25 },
    { title: "Mostra Fotografica: Forlì 1945-2025", desc: "80 anni di trasformazione urbana raccontati attraverso fotografie d'archivio e scatti contemporanei.", venue: 1, org: 0, cat: "cultura", price: 5 },
    { title: "Partita Basket — Unieuro Forlì vs Rimini", desc: "Campionato A2 di basket. Derby romagnolo al Palazzetto.", venue: 13, org: 4, cat: "sport", price: 12 },
    { title: "Erasmus Welcome Party", desc: "Festa di benvenuto per gli studenti Erasmus del campus di Forlì. DJ, drink e networking.", venue: 10, org: 2, cat: "universita", price: 5 },
    { title: "Laboratorio di Piadina", desc: "Impara a fare la vera piadina romagnola con le sfogline. Degustazione finale.", venue: 14, org: 4, cat: "cibo", price: 15 },
    { title: "Rievocazione Storica: Caterina Sforza", desc: "Corteo in costume rinascimentale dalla Piazza alla Rocca. Spettacolo pirotecnico finale.", venue: 4, org: 0, cat: "tradizione", price: null },
    { title: "Open Mic Night", desc: "Serata a microfono aperto: poesia, stand-up, musica acustica. Iscrizioni sul posto.", venue: 10, org: 4, cat: "social", price: null },
    { title: "Pilates al Tramonto", desc: "Lezione di pilates nel parco con vista tramonto. Adatto a principianti.", venue: 6, org: 4, cat: "sport", price: 5 },
    { title: "Mercatino Vintage e Artigianato", desc: "Bancarelle di vintage, handmade e artigianato locale. Musica dal vivo.", venue: 0, org: 4, cat: "tradizione", price: null },
    { title: "TEDx Forlì 2025", desc: "Ideas worth spreading — 12 speaker, temi: innovazione, sostenibilità, comunità.", venue: 2, org: 3, cat: "cultura", price: 30 },
    { title: "Serata Quiz al Bar Giardino", desc: "Pub quiz a squadre: cultura generale, musica, cinema, sport. Premi per i vincitori!", venue: 11, org: 4, cat: "social", price: null },
    // Extra events for more realistic data
    { title: "Festival Jazz ai Musei", desc: "Tre giorni di jazz con artisti nazionali e internazionali nel cortile dei Musei San Domenico.", venue: 1, org: 0, cat: "musica", price: 15 },
    { title: "Festa della Trebbiatura", desc: "Rievocazione della trebbiatura del grano con macchine d'epoca, stand gastronomici e ballo liscio.", venue: 6, org: 4, cat: "tradizione", price: null },
    { title: "Corso di Fumetto Manga", desc: "Workshop di 4 ore per imparare le basi del disegno manga. Materiali inclusi. Dai 12 anni.", venue: 8, org: 0, cat: "famiglia", price: 20 },
    { title: "Speed Dating Culturale", desc: "Incontra persone che condividono le tue passioni culturali. 15 incontri da 5 minuti.", venue: 9, org: 4, cat: "social", price: 10 },
    { title: "Sunrise Run — Parco Urbano", desc: "Corsa all'alba nel parco. 5km o 10km. Colazione offerta al traguardo.", venue: 6, org: 4, cat: "sport", price: 8 },
    { title: "Cineforum Universitario", desc: "Proiezione e dibattito su tematiche sociali. Ingresso libero con tessera studente.", venue: 3, org: 2, cat: "universita", price: null },
    { title: "Street Food Festival", desc: "Food truck da tutta Italia: arancini, panzerotti, hamburger gourmet, gelato artigianale.", venue: 5, org: 3, cat: "cibo", price: null },
    { title: "Mostra dei Presepi Artigianali", desc: "Esposizione di presepi realizzati da artigiani romagnoli. Laboratorio per bambini.", venue: 4, org: 0, cat: "tradizione", price: null },
    { title: "Concerto Coro Gospel", desc: "Il Romagna Gospel Choir in concerto. Repertorio classico e contemporaneo.", venue: 12, org: 0, cat: "musica", price: 8 },
    { title: "Giornata dello Sport", desc: "Prove gratuite di 20 discipline sportive. Dimostrazioni, mini-tornei e attività per bambini.", venue: 13, org: 0, cat: "sport", price: null },
    { title: "Workshop di Fotografia Urbana", desc: "Passeggiata fotografica nel centro storico con fotografo professionista. Max 15 partecipanti.", venue: 0, org: 4, cat: "cultura", price: 25 },
    { title: "Festa della Birra Artigianale", desc: "8 birrifici romagnoli, food pairing, musica dal vivo. Area bimbi con animazione.", venue: 6, org: 3, cat: "cibo", price: 5 },
    { title: "Career Day Campus Forlì", desc: "Incontra aziende del territorio. CV check, colloqui conoscitivi, workshop sulle competenze.", venue: 3, org: 2, cat: "universita", price: null },
    { title: "Tango Argentino in Piazza", desc: "Milonga all'aperto in Piazza Saffi. Lezione introduttiva alle 20:00, ballo libero dalle 21:00.", venue: 0, org: 4, cat: "social", price: null },
    { title: "Passeggiata Naturalistica", desc: "Escursione guidata lungo il fiume Montone. Birdwatching e riconoscimento piante.", venue: 6, org: 4, cat: "famiglia", price: null },
    { title: "Mercato dell'Antiquariato", desc: "Terza domenica del mese: antiquariato, collezionismo e curiosità sotto i portici.", venue: 0, org: 4, cat: "tradizione", price: null },
    { title: "Stand-up Comedy Night", desc: "4 comici nazionali + open mic. Presentazione di risate garantite.", venue: 10, org: 4, cat: "social", price: 12 },
    { title: "Torneo Scacchi Blitz", desc: "Torneo lampo di scacchi aperto a tutti. 5 minuti a testa. Premi per i primi classificati.", venue: 9, org: 4, cat: "sport", price: 5 },
    { title: "Concerto di Natale", desc: "Orchestra della Romagna esegue brani natalizi nella Basilica. Evento benefit per il Banco Alimentare.", venue: 12, org: 0, cat: "musica", price: null },
    { title: "Laboratorio di Coding per Ragazzi", desc: "Impara a programmare con Scratch. Per bambini dagli 8 ai 14 anni. Computer forniti.", venue: 3, org: 2, cat: "famiglia", price: null },
  ];

  let eventCount = 0;
  for (const e of events) {
    const startDate = randomDate(90);
    const endDate = new Date(startDate.getTime() + (Math.floor(Math.random() * 4) + 1) * 60 * 60 * 1000);
    const v = createdVenues[e.venue];
    const o = orgUsers[e.org];

    const id = `seed-${crypto.randomBytes(6).toString("hex")}`;
    try {
      await prisma.event.create({
        data: {
          id,
          title: e.title,
          description: e.desc,
          startDate,
          endDate,
          venue: v.name,
          address: v.address,
          city: "Forlì",
          category: e.cat,
          organizer: o.name || organizers[e.org].name,
          organizerInfo: `Organizzato da ${o.name || organizers[e.org].name}`,
          price: e.price,
          image: e.title,
          status: "published",
          source: "manual",
          latitude: v.latitude,
          longitude: v.longitude,
          capacity: v.capacity ? Math.min(Math.floor(Math.random() * 200) + 50, v.capacity) : null,
          organizerId: o.id,
          venueId: v.id,
        },
      });
      eventCount++;
    } catch {
      // Skip duplicates
    }
  }
  console.log(`✓ ${eventCount} events created`);

  // ── Cities ───────────────────────────────────────────────────────────
  const cities = [
    { slug: "forli", name: "Forlì", lat: 44.2225, lng: 12.0407, desc: "Capoluogo di provincia, città d'arte e cultura in Romagna." },
    { slug: "cesena", name: "Cesena", lat: 44.1391, lng: 12.2431, desc: "Città malatestiana con la celebre Biblioteca UNESCO." },
    { slug: "ravenna", name: "Ravenna", lat: 44.4184, lng: 12.2035, desc: "Capitale dei mosaici, patrimonio UNESCO." },
    { slug: "rimini", name: "Rimini", lat: 44.0678, lng: 12.5695, desc: "Capitale della riviera romagnola." },
  ];

  for (const c of cities) {
    await prisma.city.upsert({
      where: { slug: c.slug },
      update: {},
      create: { slug: c.slug, name: c.name, latitude: c.lat, longitude: c.lng, description: c.desc },
    });
  }
  console.log(`✓ ${cities.length} cities created`);

  // ── Scraping Sources ─────────────────────────────────────────────────
  const sources = [
    { name: "ForlìToday", type: "rss", url: "https://www.forlitoday.it/rss/eventi.xml" },
    { name: "CesenaToday", type: "rss", url: "https://www.cesenatoday.it/rss/eventi.xml" },
    { name: "Campus Forlì", type: "web", url: "https://www.unibo.it/it/campus-forli/eventi" },
    { name: "Comune di Forlì", type: "web", url: "https://www.comune.forli.fc.it/eventi" },
  ];

  for (const s of sources) {
    const existing = await prisma.scrapedSource.findFirst({ where: { name: s.name } });
    if (!existing) {
      await prisma.scrapedSource.create({ data: s });
    }
  }
  console.log(`✓ ${sources.length} scraping sources configured`);

  console.log("\n🎉 Seed complete!");
}

seed()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
