// Server-side: the catalog as the desk last saved it. Falls back to the code's catalog if the database is away.
import { withOverlay, type CatalogOverlay } from "@/lib/catalog";
import { rpc } from "@/lib/db";

export async function catalogOverlay(): Promise<CatalogOverlay> {
  try {
    return (await rpc<CatalogOverlay>("lbc_catalog")) || {};
  } catch {
    return {};
  }
}

export async function liveCatalog() {
  return withOverlay(await catalogOverlay());
}
