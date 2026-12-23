import { DEMO } from "@/lib/api"

export function DemoBanner() {
  if (!DEMO) return null
  return (
    <p id="demo-banner" className="z-30 bg-amber-100 lg:sticky lg:top-0 px-4 py-2 text-center text-sm font-medium text-amber-900">
      Demo. Not connected to real emergency services. Sample data resets every 15 minutes.
    </p>
  )
}
