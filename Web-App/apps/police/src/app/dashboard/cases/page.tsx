"use client"

import { useCallback } from "react"
import { fetchDispatches } from "@/lib/api"
import { portal } from "@/portal"
import { Chrome } from "@/shared/Chrome"
import { History } from "@/shared/History"

export default function HistoryPage() {
  return <Chrome portal={portal}>{(account) => <Content id={account.station_id} />}</Chrome>
}

function Content({ id }: { id: number }) {
  const load = useCallback(() => fetchDispatches(id), [id])
  return <History title="Case history" unit="station" initial="all" load={load} />
}
