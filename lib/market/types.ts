export type CardType = "fire" | "water" | "dark" | "nature" | "electric" | "psychic";

export interface MarketCard {
  id: string;
  name: string;
  setName: string;
  number: string;
  rarity: "Comum" | "Incomum" | "Rara" | "Ultra Rara" | "Secreta";
  type: CardType;
  hp: number;
  marketPrice: number;
  trend: number;
}

export interface MarketSeller {
  id: string;
  name: string;
  city: string;
  state: string;
  rating: number;
  reviews: number;
  sales: number;
  verified: boolean;
}

export interface IndexPoint {
  periodStart: string;
  avgBrl: number;
  sampleCount: number;
}

export interface ZoneMember {
  id: string;
  name: string;
  cardCount: number;
  reputation: number;
  isSeller: boolean;
}

export interface MarketZone {
  id: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  memberCount: number;
  cardCount: number;
  distanceKm: number;
  sellerIds: string[];
  members: ZoneMember[];
}

export type Condition = "M" | "NM" | "SP" | "MP" | "HP" | "D";

export interface MarketListing {
  id: string;
  cardId: string;
  sellerId: string;
  price: number;
  condition: Condition;
  language: "PT" | "EN" | "JP";
  quantity: number;
  distanceKm: number;
  acceptsTrade: boolean;
  featured: boolean;
}

export interface ListingWithCard extends MarketListing {
  card: MarketCard;
  seller: MarketSeller;
}

export type OrderBy = "distance" | "price_asc" | "reputation" | "newest";

export interface SearchParams {
  q?: string;
  condition?: Condition | "";
  setName?: string;
  orderBy?: OrderBy;
  maxDistance?: number;
}

export interface SuggestItem {
  card: MarketCard;
  listed: boolean;
}

export interface NewListingInput {
  cardId: string;
  condition: Condition;
  language: "PT" | "EN" | "JP";
  quantity: number;
  price: number;
  acceptsTrade: boolean;
}

export interface SearchResult {
  card: MarketCard;
  offers: number;
  minPrice: number;
  nearestKm: number;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  city: string;
}

export interface CollectionEntry {
  cardId: string;
  condition: Condition;
  quantity: number;
  album: string;
}

export interface CartLine {
  listingId: string;
  quantity: number;
}

export interface Quote {
  subtotal: number;
  shipping: number;
  fee: number;
  total: number;
  sellers: number;
}
