"use client"

import { useMemo } from "react"
import { dispatchTo, fetchBoard, setStatus, type Dispatch } from "@/lib/api"
import { portal } from "@/portal"
import { Chrome } from "@/shared/Chrome"
import { Queue, type Desk } from "@/shared/Queue"

export default function QueuePage() {
  return <Chrome portal={portal}>{(account) => <Content id={account.station_id} />}</Chrome>
}

function Content({ id }: { id: number }) {
  const desk = useMemo<Desk<Dispatch>>(
    () => ({
      unit: "station",
      load: () => fetchBoard(id),
      dispatch: (incident) => dispatchTo(incident, id),
      advance: (d) => setStatus(d.dispatch_id, d.dispatch_status === "Pending" ? "En Route" : "Resolved"),
    }),
    [id],
  )
  return <Queue desk={desk} />
}
