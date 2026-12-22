import type { CollectionEntry, MarketCard, MarketListing, MarketSeller, MarketZone, ZoneMember } from "./types";

export const cards: MarketCard[] = [
  { id: "c01", name: "Charizard ex", setName: "Obsidian Flames", number: "125/197", rarity: "Ultra Rara", type: "fire", hp: 330, marketPrice: 189.9, trend: 6.2 },
  { id: "c02", name: "Pikachu VMAX", setName: "Vivid Voltage", number: "044/185", rarity: "Ultra Rara", type: "electric", hp: 310, marketPrice: 142, trend: 3.1 },
  { id: "c03", name: "Mewtwo V", setName: "Pokémon GO", number: "030/078", rarity: "Rara", type: "psychic", hp: 220, marketPrice: 38.5, trend: -2.4 },
  { id: "c04", name: "Gengar VMAX", setName: "Fusion Strike", number: "157/264", rarity: "Ultra Rara", type: "dark", hp: 320, marketPrice: 96, trend: 8.8 },
  { id: "c05", name: "Blastoise ex", setName: "151", number: "009/165", rarity: "Rara", type: "water", hp: 280, marketPrice: 54.9, trend: 1.2 },
  { id: "c06", name: "Venusaur ex", setName: "151", number: "003/165", rarity: "Rara", type: "nature", hp: 340, marketPrice: 47, trend: 0.4 },
  { id: "c07", name: "Umbreon VMAX", setName: "Evolving Skies", number: "215/203", rarity: "Secreta", type: "dark", hp: 310, marketPrice: 1180, trend: 11.5 },
  { id: "c08", name: "Lugia V", setName: "Silver Tempest", number: "138/195", rarity: "Ultra Rara", type: "psychic", hp: 220, marketPrice: 72.5, trend: -1.1 },
  { id: "c09", name: "Gyarados ex", setName: "Paldea Evolved", number: "049/193", rarity: "Rara", type: "water", hp: 260, marketPrice: 21.9, trend: 2.7 },
  { id: "c10", name: "Raichu", setName: "Base Set", number: "014/102", rarity: "Rara", type: "electric", hp: 80, marketPrice: 310, trend: 4.9 },
  { id: "c11", name: "Arcanine", setName: "Base Set", number: "023/102", rarity: "Rara", type: "fire", hp: 100, marketPrice: 165, trend: 5.3 },
  { id: "c12", name: "Eevee", setName: "Celebrations", number: "020/025", rarity: "Comum", type: "nature", hp: 60, marketPrice: 6.9, trend: 0.8 },
  { id: "c13", name: "Mew ex", setName: "151", number: "151/165", rarity: "Ultra Rara", type: "psychic", hp: 180, marketPrice: 118, trend: 7.4 },
  { id: "c14", name: "Snorlax", setName: "Jungle", number: "011/064", rarity: "Rara", type: "dark", hp: 90, marketPrice: 89, trend: -0.6 },
  { id: "c15", name: "Magikarp", setName: "Paldea Evolved", number: "203/193", rarity: "Incomum", type: "water", hp: 30, marketPrice: 12.5, trend: 1.9 },
  { id: "c16", name: "Bulbasaur", setName: "Celebrations", number: "001/025", rarity: "Comum", type: "nature", hp: 70, marketPrice: 8.4, trend: 0.2 },
  { id: "c17", name: "Charmander", setName: "Obsidian Flames", number: "026/197", rarity: "Comum", type: "fire", hp: 70, marketPrice: 2.5, trend: 0 },
  { id: "c18", name: "Dragonite V", setName: "Brilliant Stars", number: "192/172", rarity: "Ultra Rara", type: "electric", hp: 230, marketPrice: 64, trend: 2.3 },
];

export const catalogOnly: MarketCard[] = [
  { id: "k01", name: "Charizard", setName: "Base Set", number: "004/102", rarity: "Rara", type: "fire", hp: 120, marketPrice: 2890, trend: 3.4 },
  { id: "k02", name: "Blastoise", setName: "Base Set", number: "002/102", rarity: "Rara", type: "water", hp: 100, marketPrice: 640, trend: 2.1 },
  { id: "k03", name: "Venusaur", setName: "Base Set", number: "015/102", rarity: "Rara", type: "nature", hp: 100, marketPrice: 520, trend: 1.6 },
  { id: "k04", name: "Rayquaza VMAX", setName: "Evolving Skies", number: "218/203", rarity: "Secreta", type: "dark", hp: 320, marketPrice: 410, trend: 5.8 },
  { id: "k05", name: "Lucario VSTAR", setName: "Brilliant Stars", number: "079/172", rarity: "Ultra Rara", type: "psychic", hp: 280, marketPrice: 58, trend: -0.9 },
  { id: "k06", name: "Pikachu", setName: "Celebrations", number: "005/025", rarity: "Comum", type: "electric", hp: 60, marketPrice: 19.9, trend: 0.5 },
  { id: "k07", name: "Charizard V", setName: "Brilliant Stars", number: "154/172", rarity: "Ultra Rara", type: "fire", hp: 220, marketPrice: 134, trend: 4.2 },
  { id: "k08", name: "Mewtwo ex", setName: "151", number: "150/165", rarity: "Ultra Rara", type: "psychic", hp: 230, marketPrice: 88, trend: 1.3 },
  { id: "k09", name: "Gardevoir ex", setName: "Scarlet & Violet", number: "086/198", rarity: "Rara", type: "psychic", hp: 310, marketPrice: 46, trend: -1.8 },
  { id: "k10", name: "Tyranitar V", setName: "Silver Tempest", number: "096/195", rarity: "Ultra Rara", type: "dark", hp: 230, marketPrice: 29.9, trend: 0.7 },
  { id: "k11", name: "Greninja ex", setName: "Obsidian Flames", number: "056/197", rarity: "Rara", type: "water", hp: 310, marketPrice: 37.5, trend: 2.9 },
  { id: "k12", name: "Sprigatito", setName: "Scarlet & Violet", number: "013/198", rarity: "Comum", type: "nature", hp: 70, marketPrice: 3.2, trend: 0 },
];

export const sellers: MarketSeller[] = [
  { id: "s1", name: "Loja Pallet", city: "Campinas", state: "SP", rating: 4.9, reviews: 482, sales: 1320, verified: true },
  { id: "s2", name: "Bruno Cards", city: "São Paulo", state: "SP", rating: 4.8, reviews: 211, sales: 640, verified: true },
  { id: "s3", name: "Ana Colecionadora", city: "Osasco", state: "SP", rating: 5, reviews: 58, sales: 97, verified: false },
  { id: "s4", name: "TCG Sul", city: "Porto Alegre", state: "RS", rating: 4.7, reviews: 330, sales: 905, verified: true },
  { id: "s5", name: "Rafa Troca", city: "Santo André", state: "SP", rating: 4.6, reviews: 74, sales: 160, verified: false },
  { id: "s6", name: "Cerulean Games", city: "Rio de Janeiro", state: "RJ", rating: 4.9, reviews: 612, sales: 2210, verified: true },
];

const near: Record<string, number> = { s1: 94, s2: 8, s3: 17, s4: 1110, s5: 21, s6: 430 };
const cond: MarketListing["condition"][] = ["NM", "M", "NM", "SP", "MP", "HP", "D"];
const factor = [1.0, 1.12, 0.98, 0.9, 0.78, 0.62, 0.4];

export const listings: MarketListing[] = cards.flatMap((card, i) =>
  [0, 1, 2, 3].map((k) => {
    const sellerId = sellers[(i + k * 2) % sellers.length].id;
    const c = (i + k) % cond.length;
    return {
      id: `l${card.id.slice(1)}-${k + 1}`,
      cardId: card.id,
      sellerId,
      price: Math.round(card.marketPrice * factor[c] * 100) / 100,
      condition: cond[c],
      language: (k === 3 ? "EN" : "PT") as "PT" | "EN",
      quantity: 1 + ((i + k) % 3),
      distanceKm: near[sellerId],
      acceptsTrade: (i + k) % 3 === 0,
      featured: k === 0 && i % 2 === 0,
    };
  }),
);

export const userLocation = { lat: -23.5614, lng: -46.6559, city: "São Paulo", state: "SP" };

const collectorNames = ["Rafael Mendes", "Camila Duarte", "Thiago Alves", "Juliana Costa", "Pedro Henrique", "Larissa Moura", "Gustavo Reis", "Fernanda Lima", "Diego Martins", "Bianca Rocha", "Lucas Teixeira", "Marina Santos", "Felipe Araújo", "Carolina Nunes", "Vitor Barros", "Patrícia Dias", "André Pires", "Letícia Freitas"];

const zoneSpec = [
  { id: "sp", city: "São Paulo", state: "SP", lat: -23.5505, lng: -46.6333, count: 18, sellerIds: ["s2"] },
  { id: "osasco", city: "Osasco", state: "SP", lat: -23.5324, lng: -46.7917, count: 6, sellerIds: ["s3"] },
  { id: "santo-andre", city: "Santo André", state: "SP", lat: -23.6639, lng: -46.5383, count: 5, sellerIds: ["s5"] },
  { id: "guarulhos", city: "Guarulhos", state: "SP", lat: -23.4543, lng: -46.5333, count: 4, sellerIds: [] as string[] },
  { id: "sao-bernardo", city: "São Bernardo do Campo", state: "SP", lat: -23.6914, lng: -46.5646, count: 3, sellerIds: [] as string[] },
  { id: "campinas", city: "Campinas", state: "SP", lat: -22.9099, lng: -47.0626, count: 9, sellerIds: ["s1"] },
  { id: "rio", city: "Rio de Janeiro", state: "RJ", lat: -22.9068, lng: -43.1729, count: 12, sellerIds: ["s6"] },
  { id: "poa", city: "Porto Alegre", state: "RS", lat: -30.0346, lng: -51.2177, count: 7, sellerIds: ["s4"] },
];

const haversine = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

export const zones: MarketZone[] = zoneSpec.map((z, zi) => {
  const sellerMembers: ZoneMember[] = z.sellerIds.map((id) => {
    const s = sellers.find((x) => x.id === id)!;
    return { id, name: s.name, cardCount: listings.filter((l) => l.sellerId === id).length, reputation: s.rating, isSeller: true };
  });
  const others: ZoneMember[] = Array.from({ length: z.count - sellerMembers.length }, (_, i) => {
    const seed = zi * 7 + i * 5;
    return {
      id: `m-${z.id}-${i}`,
      name: collectorNames[(zi * 3 + i) % collectorNames.length],
      cardCount: 2 + ((seed * 11) % 58),
      reputation: seed % 4 === 0 ? 0 : Math.round((3.8 + ((seed * 3) % 13) / 10) * 10) / 10,
      isSeller: false,
    };
  });
  const members = [...sellerMembers, ...others].sort((a, b) => b.cardCount - a.cardCount);
  return {
    id: z.id,
    city: z.city,
    state: z.state,
    lat: z.lat,
    lng: z.lng,
    memberCount: members.length,
    cardCount: members.reduce((n, m) => n + m.cardCount, 0),
    distanceKm: Math.round(haversine(userLocation, z) * 10) / 10,
    sellerIds: z.sellerIds,
    members,
  };
});

export const demoUser = { id: "u1", name: "Lucas", email: "demo@cardtroca.com", city: "São Paulo" };

export const demoCollection: CollectionEntry[] = [
  { cardId: "c03", condition: "NM", quantity: 1, album: "Favoritas" },
  { cardId: "c05", condition: "SP", quantity: 2, album: "151" },
  { cardId: "c12", condition: "NM", quantity: 3, album: "Favoritas" },
  { cardId: "c15", condition: "NM", quantity: 1, album: "Paldea" },
  { cardId: "c09", condition: "MP", quantity: 1, album: "Paldea" },
  { cardId: "c16", condition: "NM", quantity: 2, album: "151" },
];

export const demoWishlist = ["c01", "c07", "c13", "c10"];

const indexCards: Record<string, number> = { c01: 6.2, c02: 3.1, c07: 11.5, c10: 4.9, c13: 7.4, c11: 5.3 };

export const cardTrocaHistory: Record<string, { periodStart: string; avgBrl: number; sampleCount: number }[]> = Object.fromEntries(
  Object.entries(indexCards).map(([id, trend]) => {
    const card = cards.find((c) => c.id === id)!;
    const months = ["2026-07-01", "2026-08-01", "2026-09-01", "2026-10-01", "2026-11-01", "2026-12-01"];
    return [
      id,
      months.map((periodStart, i) => ({
        periodStart,
        avgBrl: Math.round(card.marketPrice * (1 - trend / 100 + (trend / 100) * (i / 5) + Math.sin(i * 1.7) * 0.012) * 100) / 100,
        sampleCount: 2 + ((i * 3 + id.charCodeAt(2)) % 7),
      })),
    ];
  }),
);

export const valueHistory = [
  { day: "Jul", value: 310 },
  { day: "Ago", value: 340 },
  { day: "Set", value: 335 },
  { day: "Out", value: 402 },
  { day: "Nov", value: 455 },
  { day: "Dez", value: 498 },
];
