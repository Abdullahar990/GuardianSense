import { History, Shield, ListTodo, User } from "lucide-react"
import type { Portal } from "@/shared/Chrome"

export const portal: Portal = {
  name: "Police portal",
  icon: Shield,
  nav: [
    { href: "/dashboard", label: "Queue", icon: ListTodo, also: ["/dashboard/incidents"] },
    { href: "/dashboard/cases", label: "Cases", icon: History },
    { href: "/dashboard/profile", label: "Account", icon: User, tab: true, also: ["/dashboard/settings"] },
  ],
  accountHref: "/dashboard/profile",
  accountPaths: ["/dashboard/profile", "/dashboard/settings"],
  accountName: (account) => account.station_name,
}
