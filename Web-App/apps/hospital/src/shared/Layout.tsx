import { Inter } from "next/font/google"
import { DemoBanner } from "./demo"
import { themeScript } from "./theme"
import "./glass.css"
import "./ui.css"

// Fallback after the system fonts, so it is only downloaded where those are missing.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false })

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- App Router layout, not the pages one */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <DemoBanner />
        {children}
      </body>
    </html>
  )
}
