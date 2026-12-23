import type { Metadata, Viewport } from "next";
import { Layout } from "@/shared/Layout";
import "./theme.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://abdullah-guardiansense-admin.vercel.app"),
  title: "GuardianSense Admin Portal: demo",
  description: "Demo of the GuardianSense admin portal: manage made-up hospital and police station accounts and view sample incidents. Not connected to real emergency services.",
  openGraph: { title: "GuardianSense Admin Portal: demo", description: "Demo of the GuardianSense admin portal: manage made-up hospital and police station accounts and view sample incidents. Not connected to real emergency services.", images: ["/og.png"] },
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#6d28d9" };

export default Layout;
