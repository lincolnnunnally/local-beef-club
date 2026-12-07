// Shapes and labels for the sale itself: checklist, lots, final price, payment, pickup.
// The rules live in the database (db/migrations/20261207_lbc_sales.sql); this file only names things.

export type GateKey = "broker_registration" | "food_sales_answer" | "entity_bank" | "seller_terms" | "plant_confirmed" | "stripe";

export const GATES: Array<{ key: GateKey; label: string; help: string; for: "orders" | "cards" }> = [
  {
    key: "broker_registration",
    label: "Meat broker registration filed (Form 5020-1)",
    help: "The one registration a meat broker needs. Tick it the day the form is sent.",
    for: "orders",
  },
  {
    key: "food_sales_answer",
    label: "Food Safety answered the website question",
    help: "Whether an order-taking site that never holds meat needs a Food Sales Establishment License. Tick when they say no, or when the license is in hand.",
    for: "orders",
  },
  {
    key: "entity_bank",
    label: "Business, EIN and bank account set up",
    help: "The registrations and the Stripe account go in the business's name.",
    for: "orders",
  },
  {
    key: "seller_terms",
    label: "Seller terms approved",
    help: "The terms every rancher accepts on his private page. Until this is ticked no rancher can be sent his link.",
    for: "orders",
  },
  {
    key: "plant_confirmed",
    label: "Plant confirmed",
    help: "The plant has said it will hold the boxes and hand them to named buyers, and what it charges.",
    for: "orders",
  },
  {
    key: "stripe",
    label: "Card payments set up (Stripe Connect)",
    help: "Only needed for paying by card on the site. Without it buyers pay the rancher directly and you record it here.",
    for: "cards",
  },
];

export type Gates = Record<string, { done: boolean; note: string | null; updated_at: string }>;

export type Lot = {
  id: string;
  created_at: string;
  drop_id: string | null;
  farmer_id: string;
  plant_name: string;
  plant_est: string | null;
  inspection: "state" | "usda";
  animal_tag: string | null;
  harvest_on: string | null;
  ready_on: string | null;
  packaged_lb: number | null;
  note: string | null;
};

/** What the buyer's page gets back from lbc_ticket. Nothing about any other buyer. */
export type Ticket = {
  id: string;
  name: string;
  product_id: string;
  qty: number;
  status: string;
  fulfillment: string;
  price_cents: number;
  final_lb: number;
  boxes: number;
  addr_street: string | null;
  addr_city: string | null;
  addr_state: string | null;
  addr_zip: string | null;
  confirmed_at: string | null;
  pay_status: "none" | "started" | "paid" | "offline";
  paid_cents: number | null;
  paid_at: string | null;
  ready_at: string | null;
  picked_up_at: string | null;
  plant_name: string;
  plant_est: string | null;
  inspection: "state" | "usda";
  harvest_on: string | null;
  ready_on: string | null;
  seller: string;
  seller_area: string | null;
  orders_open: boolean;
  card_open: boolean;
};

export function money(cents: number | null | undefined) {
  return `$${((cents || 0) / 100).toFixed(2)}`;
}

export function inspectionLabel(i: string) {
  return i === "usda" ? "USDA inspected" : "Georgia state inspected";
}

export function isPaid(status: string) {
  return status === "paid" || status === "offline";
}

export function serverKey() {
  return process.env.LBC_SERVER_KEY || "";
}
