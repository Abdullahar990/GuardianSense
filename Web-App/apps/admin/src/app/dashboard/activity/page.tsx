"use client"

import { fetchActivityLog } from "@/lib/api"
import { portal } from "@/portal"
import { Chrome } from "@/shared/Chrome"
import { ago } from "@/shared/incidents"
import { when } from "@/shared/IncidentSheet"
import { LoadState, useLoad } from "@/shared/load"

export default function ActivityPage() {
  return <Chrome portal={portal}>{() => <Content />}</Chrome>
}

function Content() {
  const log = useLoad(fetchActivityLog)

  return (
    <>
      <h1>Activity</h1>
      <p className="totals">Recent incidents and dispatches, newest first.</p>
      <LoadState {...log}>
        {(entries) =>
          entries.length ? (
            <ol className="panel timeline">
              {entries.map((a, i) => (
                <li key={i}>
                  <strong>{a.title}</strong>
                  <span title={when(a.timestamp)}>{ago(a.timestamp)} · {a.category} · by {a.actor}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="empty">No recent activity.</p>
          )
        }
      </LoadState>
    </>
  )
}
