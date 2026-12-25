import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/order", "Join the List", "Tell us what local beef, pork, chicken or lamb you want. Nothing is charged, and you see the final price before you pay.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
