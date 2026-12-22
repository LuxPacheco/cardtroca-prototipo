import type { SignupData } from "./signup";
import { cardTrocaHistory, cards, catalogOnly, userLocation, zones, demoCollection, demoUser, demoWishlist, listings, sellers, valueHistory } from "./fixtures";
import type {
  CartLine,
  CollectionEntry,
  ListingWithCard,
  MarketCard,
  IndexPoint,
  MarketZone,
  MarketSeller,
  NewListingInput,
  OrderBy,
  Quote,
  SearchParams,
  SearchResult,
  SessionUser,
  SuggestItem,
} from "./types";

const delay = <T,>(value: T, ms = 220) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

const catalog: MarketCard[] = [...cards, ...catalogOnly];

const cardById = (id: string) => catalog.find((c) => c.id === id);

const matchesCard = (c: MarketCard, q: string) => c.name.toLowerCase().includes(q) || c.setName.toLowerCase().includes(q) || c.number.toLowerCase().includes(q);

const isListed = (id: string) => listings.some((l) => l.cardId === id);

function hydrate(): ListingWithCard[] {
  return listings.flatMap((l) => {
    const card = cardById(l.cardId);
    const seller = sellers.find((s) => s.id === l.sellerId);
    return card && seller ? [{ ...l, card, seller }] : [];
  });
}

export const endpoints = {
  featured: "/app/api/v1/marketplace/featured",
  nearby: "/app/api/v1/marketplace/nearby",
  nearbyZones: "/app/api/v1/marketplace/nearby/bubbles",
  feed: "/app/api/v1/marketplace/feed/{kind}",
  forSale: "/app/api/v1/marketplace/listings/for-sale",
  search: "/app/api/v1/catalog/cards/search",
  card: "/app/api/v1/catalog/cards/{id}",
  cardTrocaHistory: "/app/api/v1/catalog/cards/{id}/cardtroca-price/history",
  quote: "/app/api/v1/escrow/orders/quote",
  orders: "/app/api/v1/escrow/orders",
  login: "/app/api/v1/auth/login",
  register: "/app/api/v1/auth/register",
  social: "/app/api/v1/auth/social",
  confirmEmail: "/app/api/v1/auth/email/confirm",
  profile: "/app/api/v1/me/profile",
  location: "/app/api/v1/me/location",
  deliveryDetails: "/app/api/v1/escrow/delivery-details",
  bankAccount: "/app/api/v1/escrow/seller/bank-account",
  collection: "/app/api/v1/collection/cards",
  wishlist: "/app/api/v1/collection/wishlist",
  valueHistory: "/app/api/v1/collection/value-history",
} as const;

export async function getFeatured(): Promise<ListingWithCard[]> {
  return delay(hydrate().filter((l) => l.featured).sort((a, b) => b.card.marketPrice - a.card.marketPrice).slice(0, 8));
}

export async function getNearby(): Promise<ListingWithCard[]> {
  const perSeller: Record<string, number> = {};
  const picked = hydrate()
    .filter((l) => l.distanceKm <= 100)
    .sort((a, b) => a.distanceKm - b.distanceKm || b.card.marketPrice - a.card.marketPrice)
    .filter((l) => (perSeller[l.sellerId] = (perSeller[l.sellerId] ?? 0) + 1) <= 2);
  return delay(picked.slice(0, 8));
}

export async function getRecommended(wishlist: string[] = []): Promise<(ListingWithCard & { reason: string })[]> {
  const all = hydrate();
  const set = new Set(wishlist);
  const ranked = all
    .map((l) => ({
      ...l,
      reason: set.has(l.cardId) ? "Está na sua lista de desejos" : l.card.trend >= 5 ? `Em alta: +${l.card.trend.toFixed(1)}% na semana` : "Popular entre colecionadores",
      score: (set.has(l.cardId) ? 100 : 0) + l.card.trend,
    }))
    .sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const unique = ranked.filter((l) => (seen.has(l.cardId) ? false : (seen.add(l.cardId), true)));
  return delay(unique.slice(0, 8).map((l) => ({ ...l, score: undefined })));
}

export const SEARCH_DEFAULT_DISTANCE = 50;

const byOrder = (orderBy: OrderBy) => (a: ListingWithCard, b: ListingWithCard) => {
  if (orderBy === "price_asc") return a.price - b.price;
  if (orderBy === "reputation") return b.seller.rating - a.seller.rating || b.seller.reviews - a.seller.reviews;
  if (orderBy === "newest") return b.id.localeCompare(a.id);
  return a.distanceKm - b.distanceKm || a.price - b.price;
};

export async function searchListings(params: SearchParams): Promise<ListingWithCard[]> {
  const q = (params.q ?? "").trim().toLowerCase();
  const max = params.maxDistance ?? SEARCH_DEFAULT_DISTANCE;
  const rows = hydrate()
    .filter((l) => !q || l.card.name.toLowerCase().includes(q) || l.card.setName.toLowerCase().includes(q) || l.card.number.includes(q) || `${l.card.number}`.toLowerCase() === q)
    .filter((l) => !params.condition || l.condition === params.condition)
    .filter((l) => !params.setName || l.card.setName === params.setName)
    .filter((l) => l.distanceKm <= max)
    .sort(byOrder(params.orderBy ?? "distance"));
  return delay(rows, 160);
}

export async function searchCards(params: SearchParams): Promise<SearchResult[]> {
  const rows = await searchListings(params);
  const seen = new Map<string, SearchResult>();
  for (const l of rows) {
    const cur = seen.get(l.cardId);
    if (!cur) seen.set(l.cardId, { card: l.card, offers: 1, minPrice: l.price, nearestKm: l.distanceKm });
    else {
      cur.offers += 1;
      cur.minPrice = Math.min(cur.minPrice, l.price);
      cur.nearestKm = Math.min(cur.nearestKm, l.distanceKm);
    }
  }
  const q = (params.q ?? "").trim().toLowerCase();
  const withoutOffers =
    (q || params.setName) && !params.condition
      ? catalog
          .filter((c) => !seen.has(c.id) && !isListed(c.id))
          .filter((c) => !q || matchesCard(c, q))
          .filter((c) => !params.setName || c.setName === params.setName)
          .map((card) => ({ card, offers: 0, minPrice: 0, nearestKm: 0 }))
      : [];
  return [...Array.from(seen.values()), ...withoutOffers];
}

export async function getSetNames(): Promise<string[]> {
  return delay(Array.from(new Set(catalog.map((c) => c.setName))).sort(), 60);
}

export async function suggest(q: string): Promise<SuggestItem[]> {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const found = catalog.filter((c) => matchesCard(c, s)).map((card) => ({ card, listed: isListed(card.id) }));
  const ordered = [...found.filter((i) => i.listed), ...found.filter((i) => !i.listed)];
  return delay(ordered.slice(0, 6), 60);
}

export async function searchCatalog(q: string): Promise<SuggestItem[]> {
  const s = q.trim().toLowerCase();
  const found = catalog.filter((c) => !s || matchesCard(c, s)).slice(0, 12);
  return delay(found.map((card) => ({ card, listed: isListed(card.id) })), 100);
}

export async function createListing(input: NewListingInput, user: SessionUser): Promise<{ id: string }> {
  const card = cardById(input.cardId);
  if (!card) throw new Error("Carta não encontrada no catálogo");
  if (!(input.price > 0)) throw new Error("Informe o preço do anúncio");
  if (!(input.quantity >= 1)) throw new Error("Informe a quantidade");
  if (!sellers.some((s) => s.id === user.id))
    sellers.push({ id: user.id, name: user.name, city: user.city.split("/")[0], state: user.city.split("/")[1] ?? "SP", rating: 5, reviews: 0, sales: 0, verified: false });
  const id = `l-new-${listings.length + 1}`;
  listings.push({ id, cardId: input.cardId, sellerId: user.id, price: input.price, condition: input.condition, language: input.language, quantity: input.quantity, distanceKm: 0, acceptsTrade: input.acceptsTrade, featured: false });
  return delay({ id }, 800);
}

export async function getCard(id: string): Promise<{ card: MarketCard; offers: ListingWithCard[] } | null> {
  const card = cardById(id);
  if (!card) return delay(null);
  return delay({ card, offers: hydrate().filter((l) => l.cardId === id).sort((a, b) => a.price - b.price) });
}

export async function getCardTrocaHistory(id: string): Promise<IndexPoint[]> {
  return delay(cardTrocaHistory[id] ?? [], 120);
}

export async function getZones(): Promise<{ zones: MarketZone[]; user: typeof userLocation }> {
  return delay({ zones, user: userLocation }, 120);
}

export async function getSeller(id: string): Promise<{ seller: MarketSeller; items: ListingWithCard[] } | null> {
  const seller = sellers.find((s) => s.id === id);
  if (!seller) return delay(null);
  return delay({ seller, items: hydrate().filter((l) => l.sellerId === id).sort((a, b) => b.price - a.price) });
}

export async function getListings(ids: string[]): Promise<ListingWithCard[]> {
  return delay(hydrate().filter((l) => ids.includes(l.id)), 80);
}

export const FREE_SHIPPING_FROM = 300;
export const SHIPPING_PER_SELLER = 14.9;

export async function quote(lines: CartLine[]): Promise<Quote> {
  const rows = hydrate();
  let subtotal = 0;
  const perSeller: Record<string, number> = {};
  for (const line of lines) {
    const l = rows.find((r) => r.id === line.listingId);
    if (!l) continue;
    subtotal += l.price * line.quantity;
    perSeller[l.sellerId] = (perSeller[l.sellerId] ?? 0) + l.price * line.quantity;
  }
  const sellers = Object.keys(perSeller).length;
  const shipping = Object.values(perSeller).reduce((s, v) => s + (v >= FREE_SHIPPING_FROM ? 0 : SHIPPING_PER_SELLER), 0);
  const fee = Math.round(subtotal * 0.05 * 100) / 100;
  return delay({ subtotal, shipping, fee, total: subtotal + shipping + fee, sellers }, 120);
}

export async function createOrder(lines: CartLine[]): Promise<{ id: string; items: number }> {
  return delay({ id: `CT-${Math.floor(100000 + Math.random() * 899999)}`, items: lines.length }, 900);
}

export async function login(email: string, password: string): Promise<SessionUser> {
  if (!email || !password) throw new Error("Informe e-mail e senha");
  return delay({ ...demoUser, email }, 600);
}

export async function register(name: string, email: string, password: string): Promise<SessionUser> {
  if (!name || !email || password.length < 6) throw new Error("Preencha nome, e-mail e senha de 6+ caracteres");
  return delay({ ...demoUser, name, email }, 700);
}

export async function confirmEmail(code: string): Promise<void> {
  if (!/^\d{6}$/.test(code)) throw new Error("Informe o código de 6 dígitos");
  return delay(undefined, 500);
}

export async function completeSignup(data: SignupData): Promise<SessionUser> {
  return delay({ id: "u-new", name: data.name, email: data.email, city: `${data.city}/${data.state.toUpperCase()}` }, 900);
}

export async function getCollection(): Promise<{ entries: (CollectionEntry & { card: MarketCard })[]; wishlist: MarketCard[]; history: typeof valueHistory }> {
  const entries = demoCollection.flatMap((e) => {
    const card = cardById(e.cardId);
    return card ? [{ ...e, card }] : [];
  });
  const wishlist = demoWishlist.flatMap((id) => {
    const c = cardById(id);
    return c ? [c] : [];
  });
  return delay({ entries, wishlist, history: valueHistory });
}

export const wishlistIds = demoWishlist;
