// Seller terms a rancher accepts on his private link. Approved by the owner on 2026-12-07
// ("our best effort, we can change it later"); not reviewed by a lawyer. The database will not
// let a rancher link be sent unless "Seller terms approved" is ticked on the desk. If the wording changes, change
// the version so each acceptance shows which text was agreed to.

export const TERMS_VERSION = "2026-12-07";

export const SELLER_TERMS: Array<{ title: string; text: string }> = [
  {
    title: "You are the seller",
    text: "You sell your meat to the buyer. Local Beef Club finds the buyers, takes the orders and keeps the records. The Club never owns the animal or the meat and never holds your money.",
  },
  {
    title: "Your animal, inspected processing",
    text: "You own the animal until it is slaughtered. It is slaughtered, cut, packed and labeled at a state or federally inspected plant, and every package carries the inspection mark. Meat processed any other way cannot be sold through the Club.",
  },
  {
    title: "Where it can be sold",
    text: "Meat from a Georgia state-inspected plant is sold only to buyers in Georgia. Meat with the federal mark can be sold in other states.",
  },
  {
    title: "What we say about your farm",
    text: "The site says only what you have confirmed in writing about how you raise your animals. You tell us if anything changes.",
  },
  {
    title: "Price and the Club's commission",
    text: "You and the Club agree the price of each animal's boxes before buyers are asked to pay. The Club's commission is a percentage of each sale, agreed in writing before the first order. When a buyer pays by card, the money goes to your own Stripe account and the commission is taken out of that payment. When a buyer pays you directly, the Club sends you an invoice for the commission.",
  },
  {
    title: "Problems, refunds and recalls",
    text: "If a buyer has a problem with the meat, you and the Club work it out with the buyer, and a refund comes from the seller. If the plant or the state recalls a lot, you and the plant handle the recall and the Club gives you the buyer list for that lot the same day.",
  },
  {
    title: "Pickup",
    text: "Buyers pick up their boxes at the plant, by name and ticket number, unless a delivery has been agreed with someone licensed to make it.",
  },
  {
    title: "Ending this",
    text: "Either of us can stop at any time. Orders already paid are still filled.",
  },
];
