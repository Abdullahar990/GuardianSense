"use client"

import Link from "next/link"
import { Shell } from "../../../components/dashboard/shell"
import { PageTitle, Stat } from "../../../components/dashboard/ui"
import { LoadState, useLoad } from "../../../components/shared/load"
import { fetchDashboardStats } from "@/lib/api"

export default function DashboardPage() {
  return <Shell>{() => <Content />}</Shell>
}

function Content() {
  const stats = useLoad(fetchDashboardStats)

  return (
    <>
      <PageTitle title="Dashboard" text="Current counts from the database" />
      <LoadState {...stats}>
        {(s) => (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Active Facilities" value={s.active_hospitals + s.active_police_stations} note={`${s.active_hospitals} hospitals / ${s.active_police_stations} police stations`} />
            <Stat label="Active Incidents" value={s.active_incidents} color="text-red-700" />
            <Stat label="Resolved Incidents" value={s.resolved_incidents} color="text-green-800" />
            <Stat label="Total Dispatches" value={s.total_dispatches} color="text-blue-700" note="Across all facilities" />
          </div>
        )}
      </LoadState>
      <p className="mt-6 text-sm text-gray-700">
        See <Link href="/dashboard/activity" className="font-medium text-violet-700 underline">recent activity</Link> or the{" "}
        <Link href="/dashboard/reports" className="font-medium text-violet-700 underline">incident reports</Link>.
      </p>
    </>
  )
}
