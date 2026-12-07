"use client";

import { useEffect, useState } from "react";
import { DROPS, PRODUCTS, type Drop, type Product } from "@/lib/catalog";

/** Products and drops as the desk last saved them. Starts from the code's catalog so the page never waits. */
export function useCatalog() {
  const [catalog, setCatalog] = useState<{ products: Product[]; drops: Drop[]; loaded: boolean }>({ products: PRODUCTS, drops: DROPS, loaded: false });
  useEffect(() => {
    fetch("/api/catalog", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => json.ok && setCatalog({ products: json.products || PRODUCTS, drops: json.drops || DROPS, loaded: true }))
      .catch(() => null);
  }, []);
  return catalog;
}
