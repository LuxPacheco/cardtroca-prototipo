import { cards, catalogOnly } from "@/lib/market/fixtures";
import CardView from "./CardView";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...cards, ...catalogOnly].map((c) => ({ id: c.id }));
}

export default function CardPage() {
  return <CardView />;
}
