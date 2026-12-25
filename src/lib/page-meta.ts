import type { Metadata } from "next";

/** Title, description, canonical address and shared-link text for one public page. */
export function pageMeta(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { siteName: "Local Beef Club", type: "website", locale: "en_US", url: path, title: `${title} | Local Beef Club`, description },
  };
}
