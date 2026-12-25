import { DEMO } from "@/lib/api"

export function DemoBanner() {
  if (!DEMO) return null
  return (
    <p id="demo-banner" className="demo-banner" data-notice>
      Demo. Not connected to real emergency services. Sample data resets every 15 minutes.
    </p>
  )
}
