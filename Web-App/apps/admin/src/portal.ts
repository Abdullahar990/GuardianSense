import { Activity, Building2, LayoutDashboard, SlidersHorizontal, Siren } from "lucide-react"
import type { Portal } from "@/shared/Chrome"

export const portal: Portal = {
  name: "Admin portal",
  icon: SlidersHorizontal,
  nav: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/access", label: "Facilities", icon: Building2, also: ["/dashboard/hospital", "/dashboard/police"] },
    { href: "/dashboard/reports", label: "Incidents", icon: Siren },
    { href: "/dashboard/activity", label: "Activity", icon: Activity },
  ],
  accountHref: "/dashboard/settings",
  accountPaths: ["/dashboard/settings"],
  accountName: (admin) => admin.name,
}
