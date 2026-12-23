import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DemoBanner } from "../../components/shared/demo";

export const metadata: Metadata = {
  metadataBase: new URL("https://abdullah-guardiansense-admin.vercel.app"),
  title: "GuardianSense Admin Portal: demo",
  description: "Demo of the GuardianSense admin portal: manage made-up hospital and police station accounts and view sample incidents. Not connected to real emergency services.",
  openGraph: { title: "GuardianSense Admin Portal: demo", description: "Demo of the GuardianSense admin portal: manage made-up hospital and police station accounts and view sample incidents. Not connected to real emergency services.", images: ["/og.png"] },
};

export const viewport: Viewport = {
  themeColor: "#6d28d9",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <DemoBanner />
        {children}
      </body>
    </html>
  );
}
