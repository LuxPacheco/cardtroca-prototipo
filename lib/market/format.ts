export const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const km = (v: number) => (v >= 9999 ? "—" : v < 1 ? "< 1 km" : `${Math.round(v)} km`);

export const profileHref = (sellerId: string) => `/marketplace/vendedor/${sellerId}`;
