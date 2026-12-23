import type { Metadata, Viewport } from "next";
import { Layout } from "@/shared/Layout";
import "./theme.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://abdullah-guardiansense-police.vercel.app"),
  title: "GuardianSense Police Portal: demo",
  description: "Demo of the GuardianSense police portal: view sample incidents and mark dispatches. Not connected to real emergency services.",
  openGraph: { title: "GuardianSense Police Portal: demo", description: "Demo of the GuardianSense police portal: view sample incidents and mark dispatches. Not connected to real emergency services.", images: ["/og.png"] },
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#1d4ed8" };

export default Layout;
