"use client"

import { useMemo } from "react"
import { advanceDispatch, dispatchTo, fetchBoard, type Dispatch } from "@/lib/api"
import { portal } from "@/portal"
import { Chrome } from "@/shared/Chrome"
import { Queue, type Desk } from "@/shared/Queue"

export default function QueuePage() {
  return <Chrome portal={portal}>{(account) => <Content id={account.hospital_id} />}</Chrome>
}

function Content({ id }: { id: number }) {
  const desk = useMemo<Desk<Dispatch>>(
    () => ({
      unit: "hospital",
      load: () => fetchBoard(id),
      dispatch: (incident) => dispatchTo(incident, id),
      advance: advanceDispatch,
    }),
    [id],
  )
  return <Queue desk={desk} />
}
