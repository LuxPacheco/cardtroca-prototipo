import { SellerView } from "./SellerView";
import { sellers } from "@/lib/market/fixtures";

export const dynamicParams = false;

export function generateStaticParams() {
  return sellers.map((s) => ({ id: s.id }));
}

export default function SellerPage() {
  return <SellerView />;
}
