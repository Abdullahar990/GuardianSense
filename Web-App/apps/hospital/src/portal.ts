import { History, Hospital, ListTodo, User } from "lucide-react"
import type { Portal } from "@/shared/Chrome"

export const portal: Portal = {
  name: "Hospital portal",
  icon: Hospital,
  nav: [
    { href: "/dashboard", label: "Queue", icon: ListTodo, also: ["/active-incidents"] },
    { href: "/incident-history", label: "History", icon: History },
    { href: "/profile", label: "Account", icon: User, tab: true, also: ["/settings"] },
  ],
  accountHref: "/profile",
  accountPaths: ["/profile", "/settings"],
  accountName: (account) => account.hospital_name,
}
