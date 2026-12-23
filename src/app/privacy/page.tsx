import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal-page";

export const metadata: Metadata = {
  title: { absolute: "Privacy Policy | Local Beef Club" },
  description:
    "What Local Beef Club collects when you reserve a box or apply as a farmer, who sees it, and your choices.",
  alternates: { canonical: "https://beef.unitedundergod.org/privacy" },
};

const INTRO = [
  "Local Beef Club is part of the United Under God family of apps.",
  "This page says what we collect and what we do with it.",
];

const SECTIONS: LegalSection[] = [
  {
    heading: "What we collect",
    items: [
      "Reservations: your name, email, phone, what you want, how you will get it, any notes, and who a gift is for.",
      "Farmers: your name, contact details, farm and animals, and what you tell us about how you raise them.",
      "Orders: price, payment status, pickup and ticket number. If you pay by card, your card number goes to Stripe, not to us.",
    ],
  },
  {
    heading: "Who sees it",
    paragraphs: [
      "We use your details to plan the drop, email you about your order and answer you. The rancher who sells you the meat and the plant that packs it get what they need to fill and hand over your order. If a lot is recalled, the seller gets the list of its buyers so you can be reached.",
      "Your private order link opens your order without a password. Do not share it.",
    ],
  },
  {
    heading: "Sharing",
    paragraphs: [
      "We do not sell your personal information. We use outside companies to host the site, store the data, send email and take cards. We may share information if the law requires it.",
      "We keep sale records as long as food safety and tax rules require.",
      "Our hosting company keeps ordinary server logs, which can include your IP address, to run the site and keep it secure.",
    ],
  },
  {
    heading: "Your choices",
    paragraphs: [
      "You can ask what we hold about you, ask us to correct it, or ask us to delete it. Write to the address below.",
    ],
  },
  {
    heading: "Children",
    paragraphs: [
      "Local Beef Club is not meant for children under 13, and we do not knowingly collect information from them. If you think a child has given us information, tell us and we will remove it.",
    ],
  },
  {
    heading: "Changes",
    paragraphs: [
      "If this policy changes, we will post the new version here with a new date.",
    ],
  },
];

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" intro={INTRO} sections={SECTIONS} other="terms" />;
}
