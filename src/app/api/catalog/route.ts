import { ok } from "@/lib/api";
import { liveCatalog } from "@/lib/live-catalog";

export const dynamic = "force-dynamic";

// Public: the products (with the desk's prices) and the drops the site shows.
export async function GET() {
  const { products, drops, processors } = await liveCatalog();
  return ok({ products, drops, processors: processors.map((p) => ({ id: p.id, name: p.name })) });
}
