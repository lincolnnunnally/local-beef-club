import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/sell", "For Farmers and Ranchers", "Raise beef, pork, chicken or lamb near Vidalia, Georgia? Tell us about your farm and find buyers before harvest.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
