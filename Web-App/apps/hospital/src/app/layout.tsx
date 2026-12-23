import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { DemoBanner } from "../../components/shared/demo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://abdullah-guardiansense-hospital.vercel.app"),
  title: "GuardianSense Hospital Portal: demo",
  description: "Demo of the GuardianSense hospital portal: view sample incidents and mark dispatches. Not connected to real emergency services.",
  openGraph: { title: "GuardianSense Hospital Portal: demo", description: "Demo of the GuardianSense hospital portal: view sample incidents and mark dispatches. Not connected to real emergency services.", images: ["/og.png"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <DemoBanner />
        {children}
      </body>
    </html>
  );
}
