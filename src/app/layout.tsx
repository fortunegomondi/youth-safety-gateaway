import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LindaMesh KE · Zero-Trust Youth Safety Gateway",
  description:
    "Open-source zero-trust API privacy, selective-disclosure identity and youth safety enforcement gateway aligned with Kenya's Online Safety Bill 2026 and Data Protection Act 2019.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
