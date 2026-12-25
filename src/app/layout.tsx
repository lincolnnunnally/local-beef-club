import type { Metadata } from "next";
import "./globals.css";
import { Shell } from "@/components/shell";

export const metadata: Metadata = {
  metadataBase: new URL("https://beef.unitedundergod.org"),
  title: { default: "Local Beef Club | Local beef for Vidalia and South Georgia", template: "%s | Local Beef Club" },
  openGraph: { siteName: "Local Beef Club", type: "website", locale: "en_US" },
  description:
    "Know your farmer. Know your food. Join the list for local beef in Vidalia and South Georgia, picked up at an inspected processor. Pork, chicken, and lamb lists are open too.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
