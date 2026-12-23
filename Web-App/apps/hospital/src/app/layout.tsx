import type { Metadata, Viewport } from "next";
import { Layout } from "@/shared/Layout";
import "./theme.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://abdullah-guardiansense-hospital.vercel.app"),
  title: "GuardianSense Hospital Portal: demo",
  description: "Demo of the GuardianSense hospital portal: view sample incidents and mark dispatches. Not connected to real emergency services.",
  openGraph: { title: "GuardianSense Hospital Portal: demo", description: "Demo of the GuardianSense hospital portal: view sample incidents and mark dispatches. Not connected to real emergency services.", images: ["/og.png"] },
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#0d6e63" };

export default Layout;
