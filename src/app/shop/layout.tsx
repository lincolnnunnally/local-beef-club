import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/shop", "Beef Boxes, Quarters and Halves", "Family, ground beef, steak and freezer boxes, plus quarter, half and whole beef for Vidalia and South Georgia. Target prices. Join the list free.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
