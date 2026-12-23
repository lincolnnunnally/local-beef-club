import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal-page";

export const metadata: Metadata = {
  title: { absolute: "Terms of Use | Local Beef Club" },
  description:
    "The terms for reserving local meat through Local Beef Club: who the seller is, when you pay, pickup, and problems with an order.",
  alternates: { canonical: "https://beef.unitedundergod.org/terms" },
};

const INTRO = [
  "Local Beef Club is part of the United Under God family of apps.",
  "By using Local Beef Club, you agree to these terms.",
];

const SECTIONS: LegalSection[] = [
  {
    heading: "Who sells the meat",
    paragraphs: [
      "The rancher is the seller. Local Beef Club finds buyers, takes the orders and keeps the records. The Club does not own the animal or the meat, and does not hold your money.",
    ],
  },
  {
    heading: "Reserving and paying",
    paragraphs: [
      "A reservation is a request, and it costs nothing. You see the final price and the date before you are asked to pay. You can cancel a reservation by replying to our email.",
      "A drop goes ahead when enough of it is reserved. If it fills slowly, the date can move, and you can wait, switch or cancel. You must be 18 or older to buy.",
    ],
  },
  {
    heading: "Inspection and where it can go",
    paragraphs: [
      "Meat is processed at an inspected plant and carries the inspection mark. Meat from a Georgia state-inspected plant is sold only to buyers in Georgia.",
    ],
  },
  {
    heading: "Weight, pickup and care",
    paragraphs: [
      "Boxes are cut from real animals, so weights and cuts vary. Pickup is at the plant, by name and ticket number, unless a delivery is agreed. Plant storage costs may apply if a box is left past the pickup window; How it works has the current details. Keep meat frozen and cook it safely.",
    ],
  },
  {
    heading: "If there is a problem",
    paragraphs: [
      "Write to us. We work it out with you and the seller, and any refund comes from the seller.",
    ],
  },
  {
    heading: "No guarantees",
    paragraphs: [
      "Local Beef Club is provided \"as is\". We work to keep it running and correct, but we cannot promise it will always be available or free of mistakes.",
    ],
  },
  {
    heading: "Changes",
    paragraphs: [
      "If these terms change, we will post the new version here with a new date.",
    ],
  },
];

export default function TermsPage() {
  return <LegalPage title="Terms of Use" intro={INTRO} sections={SECTIONS} other="privacy" />;
}
