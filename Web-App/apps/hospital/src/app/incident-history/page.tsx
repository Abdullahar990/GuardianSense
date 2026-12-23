"use client"

import { useCallback } from "react"
import { fetchBoard } from "@/lib/api"
import { portal } from "@/portal"
import { Chrome } from "@/shared/Chrome"
import { History } from "@/shared/History"

export default function HistoryPage() {
  return <Chrome portal={portal}>{(account) => <Content id={account.hospital_id} />}</Chrome>
}

function Content({ id }: { id: number }) {
  const load = useCallback(() => fetchBoard(id).then((b) => b.dispatches), [id])
  return <History title="Incident history" unit="hospital" initial="resolved" load={load} />
}
