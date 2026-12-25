export type Practice = {
  grassFed: boolean;
  grassFinished: boolean;
  pastureRaised: boolean;
  rotationalGrazing: boolean;
  organicCertified: boolean;
  noRoutineAntibiotics: boolean;
  noHormones: boolean;
};

export type Farm = {
  id: string;
  name: string;
  area: string;
  milesFromVidalia: number;
  story: string;
  practices: Practice;
  animals: string[];
  processorId: string;
  confirmed: boolean;
};

export type Processor = {
  id: string;
  name: string;
  city: string;
  inspection: string;
  species: string[];
  pickup: boolean;
  holdFrozen: boolean;
  notes: string;
  confirmed: boolean;
};

export type Species = "beef" | "pork" | "chicken" | "lamb";

export const SPECIES: Array<{ id: Species; label: string; note: string }> = [
  { id: "beef", label: "Beef", note: "The first farm and processor are not confirmed yet." },
  { id: "pork", label: "Pork", note: "Interest list. Opens as a drop when a local hog farm signs on." },
  { id: "chicken", label: "Chicken", note: "Interest list. Opens as a drop when a pastured-poultry farm signs on." },
  { id: "lamb", label: "Lamb", note: "Interest list. Opens as a drop when a local sheep farm signs on." },
];

export type Product = {
  id: string;
  name: string;
  species: Species;
  /** Rough packaged pounds per unit, used only for the drop fill meter. 0 = quoted. */
  estLb: number;
  kind: "family" | "steak" | "grill" | "ground" | "freezer" | "premium" | "share" | "bulk" | "gift";
  audience: Array<"family" | "individual" | "restaurant" | "catering" | "venue" | "gift" | "grocery">;
  pounds: string;
  price: number;
  priceNote: string;
  blurb: string;
  contents: string[];
};

export type Drop = {
  id: string;
  title: string;
  species: Species;
  farmId: string;
  processorId: string;
  orderBy: string;
  pickupOn: string;
  pickupIsEstimate: boolean;
  packagedLb: number;
  committedLb: number;
  fillFloorLb: number;
  familyBoxesSold: number;
  restaurantLb: number;
  groceryLb: number;
  status: "open" | "filling" | "harvest-set" | "aging" | "ready" | "closed";
  remainingBoxes: number;
  ageDays: number;
  cutPackDays: number;
};

export const PROCESSORS: Processor[] = [
  {
    id: "mclemore",
    name: "McLemore’s Abattoir",
    city: "Vidalia, Georgia",
    inspection: "Inspection still to be confirmed",
    species: ["Cattle"],
    pickup: true,
    holdFrozen: true,
    notes:
      "The plant we hope to start with, so meat can stay in their freezer until you pick it up. Nothing is agreed yet: pricing, pickup, labels, and hold fees still need a direct conversation.",
    confirmed: false,
  },
];

export const FARMS: Farm[] = [
  {
    id: "semiema",
    name: "Semiema Farms",
    area: "Swainsboro area",
    milesFromVidalia: 28,
    story:
      "The ranch we hope to start with. Nothing is agreed yet. We will only publish how the animals are raised once the farmer has told us and stands behind it.",
    practices: {
      grassFed: true,
      grassFinished: true,
      pastureRaised: true,
      rotationalGrazing: true,
      organicCertified: false,
      noRoutineAntibiotics: true,
      noHormones: true,
    },
    animals: ["Beef"],
    processorId: "mclemore",
    confirmed: false,
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "family",
    species: "beef",
    estLb: 22,
    name: "Family Box",
    kind: "family",
    audience: ["family"],
    pounds: "About 22 lb",
    price: 199,
    priceNote: "Target. Final price set per drop after the animal math.",
    blurb: "The easy yes. Mixed beef for a household that cooks real meals.",
    contents: ["Ground beef", "Steaks", "A roast", "Stew or cube beef"],
  },
  {
    id: "ground",
    species: "beef",
    estLb: 20,
    name: "Ground Beef Box",
    kind: "ground",
    audience: ["family", "individual"],
    pounds: "About 20 lb",
    price: 159,
    priceNote: "Target.",
    blurb: "Tacos, chili, sloppy joes, meatloaf. No extra thinking.",
    contents: ["2 lb packs of ground beef"],
  },
  {
    id: "steak",
    species: "beef",
    estLb: 10,
    name: "Steak Box",
    kind: "steak",
    audience: ["individual", "family", "gift"],
    pounds: "About 10 lb",
    price: 189,
    priceNote: "Limited by how many steaks one animal actually has.",
    blurb: "Ribeyes, strips, and sirloins when the carcass has them.",
    contents: ["Ribeye", "Strip", "Sirloin"],
  },
  {
    id: "grill",
    species: "beef",
    estLb: 16,
    name: "Grill Box",
    kind: "grill",
    audience: ["family", "gift"],
    pounds: "About 16 lb",
    price: 179,
    priceNote: "Target.",
    blurb: "Saturday afternoon food. Burgers and steaks together.",
    contents: ["Ground beef", "Steaks", "Kabob or stew cubes"],
  },
  {
    id: "freezer",
    species: "beef",
    estLb: 40,
    name: "Freezer Box",
    kind: "freezer",
    audience: ["family"],
    pounds: "About 40 lb",
    price: 349,
    priceNote: "Target.",
    blurb: "Fill the chest freezer without buying a quarter.",
    contents: ["Ground", "Roasts", "Steaks", "Stew"],
  },
  {
    id: "premium",
    species: "beef",
    estLb: 8,
    name: "Premium Box",
    kind: "premium",
    audience: ["gift", "individual"],
    pounds: "About 8 lb",
    price: 165,
    priceNote: "Target.",
    blurb: "A smaller box of the cuts people talk about.",
    contents: ["Ribeye", "Tenderloin when available"],
  },
  {
    id: "gift",
    species: "beef",
    estLb: 10,
    name: "Gift Box",
    kind: "gift",
    audience: ["gift"],
    pounds: "About 10 lb",
    price: 149,
    priceNote: "Ships as a pickup ticket the recipient can use.",
    blurb: "Send someone a ready date at the processor, not a melting box.",
    contents: ["Mixed steaks and ground", "A note from you"],
  },
  {
    id: "quarter",
    species: "beef",
    estLb: 110,
    name: "Quarter Beef",
    kind: "share",
    audience: ["family"],
    pounds: "About 100–120 lb",
    price: 875,
    priceNote: "Target. Final price set per drop. Nothing is paid until you confirm it.",
    blurb: "A quarter's worth of inspected, packed beef from one animal. You get the mix that quarter produces.",
    contents: ["Assorted cuts from one quarter"],
  },
  {
    id: "half",
    species: "beef",
    estLb: 220,
    name: "Half Beef",
    kind: "share",
    audience: ["family"],
    pounds: "About 200–240 lb",
    price: 1650,
    priceNote: "Target. Final price set per drop. Nothing is paid until you confirm it.",
    blurb: "Serious freezer space. Inspected and packed, best price per pound on the board.",
    contents: ["Assorted cuts from one half"],
  },
  {
    id: "whole",
    species: "beef",
    estLb: 450,
    name: "Whole Beef",
    kind: "share",
    audience: ["family", "venue"],
    pounds: "About 430–475 lb packaged",
    price: 3100,
    priceNote: "Quoted per animal.",
    blurb: "All the inspected, packed beef from one steer. We coordinate the plant.",
    contents: ["All the cuts from one animal"],
  },
  {
    id: "bulk",
    species: "beef",
    estLb: 0,
    name: "Restaurant / Banquet Order",
    kind: "bulk",
    audience: ["restaurant", "catering", "venue", "grocery"],
    pounds: "You name the pounds and cuts",
    price: 0,
    priceNote: "Quoted. Complements family boxes so the whole animal sells.",
    blurb: "Ground for the line, steaks for Friday, brisket for a rehearsal dinner.",
    contents: ["Ground", "Ribeye", "Strip", "Brisket", "Roasts", "Custom"],
  },
  {
    id: "pork-box",
    species: "pork",
    estLb: 15,
    name: "Pork Box",
    kind: "family",
    audience: ["family", "individual"],
    pounds: "About 15 lb",
    price: 0,
    priceNote: "Price set when a hog farm signs on. Joining the list costs nothing.",
    blurb: "Chops, bacon, sausage, and a roast from a hog raised nearby.",
    contents: ["Chops", "Bacon", "Sausage", "A roast"],
  },
  {
    id: "half-hog",
    species: "pork",
    estLb: 90,
    name: "Half Hog",
    kind: "share",
    audience: ["family"],
    pounds: "About 80–100 lb",
    price: 0,
    priceNote: "Price set when a hog farm signs on.",
    blurb: "Half an animal, cut the way your family cooks.",
    contents: ["Assorted cuts from one half"],
  },
  {
    id: "chicken-five",
    species: "chicken",
    estLb: 20,
    name: "Pasture Chicken, 5 Birds",
    kind: "family",
    audience: ["family", "individual"],
    pounds: "About 20 lb",
    price: 0,
    priceNote: "Price set when a poultry farm signs on. We will say how each batch is processed.",
    blurb: "Five whole birds for the freezer. Roast one, stock the rest.",
    contents: ["5 whole chickens"],
  },
  {
    id: "lamb-box",
    species: "lamb",
    estLb: 12,
    name: "Lamb Box",
    kind: "family",
    audience: ["family", "individual", "gift"],
    pounds: "About 12 lb",
    price: 0,
    priceNote: "Price set when a sheep farm signs on.",
    blurb: "Chops, a leg, and ground lamb.",
    contents: ["Chops", "Leg", "Ground lamb"],
  },
  {
    id: "half-lamb",
    species: "lamb",
    estLb: 22,
    name: "Half Lamb",
    kind: "share",
    audience: ["family", "restaurant", "venue"],
    pounds: "About 20–25 lb",
    price: 0,
    priceNote: "Price set when a sheep farm signs on.",
    blurb: "A whole half, for a family table or an event menu.",
    contents: ["Assorted cuts from one half"],
  },
];

export const DROPS: Drop[] = [
  {
    id: "beef-1",
    title: "Vidalia Local Beef Drop",
    species: "beef",
    farmId: "semiema",
    processorId: "mclemore",
    orderBy: "",
    pickupOn: "",
    pickupIsEstimate: true,
    packagedLb: 465,
    committedLb: 0,
    fillFloorLb: 350,
    familyBoxesSold: 0,
    restaurantLb: 0,
    groceryLb: 0,
    status: "filling",
    remainingBoxes: 18,
    ageDays: 14,
    cutPackDays: 7,
  },
];

export function farmById(id: string) {
  return FARMS.find((f) => f.id === id);
}

export function processorById(id: string) {
  return PROCESSORS.find((p) => p.id === id);
}

/**
 * The ready date to show a buyer, or "" while there is not a real one. An estimate made before the drop
 * fills is not shown: the clock has not started, so any date is a guess.
 */
export function readyDate(d: Drop) {
  const clockStarted = d.status === "harvest-set" || d.status === "aging" || d.status === "ready";
  return d.pickupOn && (clockStarted || !d.pickupIsEstimate) ? d.pickupOn : "";
}

export function priceLabel(p: Product) {
  if (p.price) return `Target $${p.price}`;
  return p.estLb ? "Interest list" : "Quoted";
}

export function speciesLabel(id: string) {
  return SPECIES.find((s) => s.id === id)?.label || id;
}

export function dropsFor(species: Species) {
  return DROPS.filter((d) => d.species === species && d.status !== "closed");
}

export function productById(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export function practiceLabels(p: Practice) {
  const out: string[] = [];
  if (p.pastureRaised) out.push("Pasture raised");
  if (p.grassFed && p.grassFinished) out.push("Grass-fed and grass-finished");
  else if (p.grassFed) out.push("Grass-fed");
  if (p.rotationalGrazing) out.push("Rotational grazing");
  if (p.noHormones) out.push("No added hormones");
  if (p.noRoutineAntibiotics) out.push("No routine antibiotics");
  if (p.organicCertified) out.push("Organic certified");
  else out.push("Not organic-certified");
  return out;
}

/**
 * What the desk has changed without a code change (db/migrations/20261207b_lbc_catalog.sql).
 * prices: the price shown per product, and whether it is on the site.
 * products / farms / processors: added ones, or edited copies of the ones above (matched by id).
 * drops: when present, the whole list of drops.
 */
export type CatalogOverlay = {
  prices?: Record<string, { price?: number; hidden?: boolean }>;
  drops?: Drop[];
  products?: Product[];
  farms?: Farm[];
  processors?: Processor[];
};

export const DROP_STATUSES: Drop["status"][] = ["open", "filling", "harvest-set", "aging", "ready", "closed"];
export const PRODUCT_KINDS: Product["kind"][] = ["family", "steak", "grill", "ground", "freezer", "premium", "share", "bulk", "gift"];
export const KIND_LABEL: Record<Product["kind"], string> = {
  family: "Family mix", steak: "Steaks / prime", grill: "Grill", ground: "Ground", freezer: "Freezer",
  premium: "Premium", share: "Quarter / half / whole", bulk: "Restaurant / banquet", gift: "Gift",
};
export const AUDIENCES: Product["audience"] = ["family", "individual", "restaurant", "catering", "venue", "gift", "grocery"];
export const PRACTICE_KEYS: Array<{ key: keyof Practice; label: string }> = [
  { key: "pastureRaised", label: "Pasture raised" },
  { key: "grassFed", label: "Grass-fed" },
  { key: "grassFinished", label: "Grass-finished" },
  { key: "rotationalGrazing", label: "Rotational grazing" },
  { key: "noHormones", label: "No added hormones" },
  { key: "noRoutineAntibiotics", label: "No routine antibiotics" },
  { key: "organicCertified", label: "Organic certified" },
];

const num = (v: unknown, fallback: number) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : fallback);
const text = (v: unknown, max = 600) => String(v ?? "").slice(0, max);

function cleanDrop(d: Partial<Drop>): Drop | null {
  if (!d || !d.id || !d.title || !SPECIES.some((s) => s.id === d.species)) return null;
  return {
    id: String(d.id),
    title: text(d.title, 120),
    species: d.species as Species,
    farmId: String(d.farmId || ""),
    processorId: String(d.processorId || ""),
    orderBy: String(d.orderBy || ""),
    pickupOn: String(d.pickupOn || ""),
    pickupIsEstimate: d.pickupIsEstimate !== false,
    packagedLb: num(d.packagedLb, 465),
    committedLb: num(d.committedLb, 0),
    fillFloorLb: num(d.fillFloorLb, 350) || 350,
    familyBoxesSold: num(d.familyBoxesSold, 0),
    restaurantLb: num(d.restaurantLb, 0),
    groceryLb: num(d.groceryLb, 0),
    status: DROP_STATUSES.includes(d.status as Drop["status"]) ? (d.status as Drop["status"]) : "filling",
    remainingBoxes: num(d.remainingBoxes, 0),
    ageDays: num(d.ageDays, 14),
    cutPackDays: num(d.cutPackDays, 7),
  };
}

function cleanProduct(p: Partial<Product>): Product | null {
  if (!p || !p.id || !p.name || !SPECIES.some((s) => s.id === p.species)) return null;
  const audience = (Array.isArray(p.audience) ? p.audience : []).filter((a) => AUDIENCES.includes(a));
  return {
    id: text(p.id, 40),
    name: text(p.name, 80),
    species: p.species as Species,
    estLb: num(p.estLb, 0),
    kind: PRODUCT_KINDS.includes(p.kind as Product["kind"]) ? (p.kind as Product["kind"]) : "family",
    audience: audience.length ? audience : ["family"],
    pounds: text(p.pounds, 80),
    price: num(p.price, 0),
    priceNote: text(p.priceNote, 200),
    blurb: text(p.blurb, 300),
    contents: (Array.isArray(p.contents) ? p.contents : []).map((c) => text(c, 80)).filter(Boolean).slice(0, 12),
  };
}

function cleanFarm(f: Partial<Farm>): Farm | null {
  if (!f || !f.id || !f.name) return null;
  const pr = (f.practices || {}) as Partial<Practice>;
  return {
    id: text(f.id, 40),
    name: text(f.name, 120),
    area: text(f.area, 120),
    milesFromVidalia: num(f.milesFromVidalia, 0),
    story: text(f.story, 1200),
    practices: {
      grassFed: Boolean(pr.grassFed), grassFinished: Boolean(pr.grassFinished), pastureRaised: Boolean(pr.pastureRaised),
      rotationalGrazing: Boolean(pr.rotationalGrazing), organicCertified: Boolean(pr.organicCertified),
      noRoutineAntibiotics: Boolean(pr.noRoutineAntibiotics), noHormones: Boolean(pr.noHormones),
    },
    animals: (Array.isArray(f.animals) ? f.animals : []).map((a) => text(a, 40)).filter(Boolean),
    processorId: text(f.processorId, 40),
    confirmed: Boolean(f.confirmed),
  };
}

function cleanProcessor(p: Partial<Processor>): Processor | null {
  if (!p || !p.id || !p.name) return null;
  return {
    id: text(p.id, 40),
    name: text(p.name, 120),
    city: text(p.city, 120),
    inspection: text(p.inspection, 160),
    species: (Array.isArray(p.species) ? p.species : []).map((a) => text(a, 40)).filter(Boolean),
    pickup: p.pickup !== false,
    holdFrozen: Boolean(p.holdFrozen),
    notes: text(p.notes, 800),
    confirmed: Boolean(p.confirmed),
  };
}

/** The code's list with the desk's copies on top: same id replaces, new id is added at the end. */
function mergeById<T extends { id: string }>(base: T[], extra: unknown, clean: (v: Partial<T>) => T | null): T[] {
  const mine = (Array.isArray(extra) ? extra : []).map((v) => clean(v as Partial<T>)).filter((v): v is T => Boolean(v));
  const byId = new Map(mine.map((v) => [v.id, v]));
  return [...base.map((b) => byId.get(b.id) || b), ...mine.filter((v) => !base.some((b) => b.id === v.id))];
}

/** The code's catalog with the desk's changes on top. `products` leaves out hidden ones. */
export function withOverlay(overlay?: CatalogOverlay | null) {
  const prices = overlay?.prices || {};
  const allProducts = mergeById(PRODUCTS, overlay?.products, cleanProduct).map((p) => {
    const price = Number(prices[p.id]?.price);
    return prices[p.id]?.price !== undefined && Number.isFinite(price) && price >= 0 ? { ...p, price } : p;
  });
  const products = allProducts.filter((p) => !prices[p.id]?.hidden);
  const drops = Array.isArray(overlay?.drops) ? overlay.drops.map(cleanDrop).filter((d): d is Drop => Boolean(d)) : DROPS;
  const farms = mergeById(FARMS, overlay?.farms, cleanFarm);
  const processors = mergeById(PROCESSORS, overlay?.processors, cleanProcessor);
  return { products, allProducts, drops, farms, processors };
}
