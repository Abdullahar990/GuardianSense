"use client"

import Link from "next/link"
import { fetchDashboardStats, fetchHospitals, fetchIncidents, fetchPoliceStations } from "@/lib/api"
import { portal } from "@/portal"
import { Chrome } from "@/shared/Chrome"
import { ago, count, sortIncidents } from "@/shared/incidents"
import { LoadState, useLoad } from "@/shared/load"
import { Status } from "@/shared/status"

async function fetchOverview() {
  const [stats, hospitals, stations, active] = await Promise.all([fetchDashboardStats(), fetchHospitals(), fetchPoliceStations(), fetchIncidents()])
  return {
    stats,
    unassigned: sortIncidents(active.filter((i) => !i.incident_dispatch?.length), () => true, (i) => i.detected_at, (i) => i.incident_id),
    inactive: [
      ...hospitals.filter((h) => !h.is_active).map((h) => ({ id: `H-${h.hospital_id}`, name: h.hospital_name, type: "hospital" })),
      ...stations.filter((s) => !s.is_active).map((s) => ({ id: `PS-${s.station_id}`, name: s.station_name, type: "police" })),
    ],
  }
}

export default function OverviewPage() {
  return <Chrome portal={portal}>{() => <Content />}</Chrome>
}

function Content() {
  const overview = useLoad(fetchOverview)

  return (
    <>
      <h1>Overview</h1>
      <LoadState {...overview}>
        {({ stats, unassigned, inactive }) => (
          <>
            <p className="totals">
              {unassigned.length || inactive.length ? "What needs attention comes first." : "Nothing needs attention: every facility is active and every open incident has a responder."}
            </p>
            <div className="columns">
              <section className="panel" aria-labelledby="unassigned-title">
                <h2 id="unassigned-title">Unassigned incidents</h2>
                {unassigned.length === 0 && <p className="quiet">None.</p>}
                <ul>
                  {unassigned.map((i) => (
                    <li key={i.incident_id} className="attention">
                      <strong>#{i.incident_id}</strong>
                      <span className="quiet">{ago(i.detected_at)}</span>
                      <Status state="Unassigned" />
                    </li>
                  ))}
                </ul>
                <Link href="/dashboard/reports" className="btn btn-plain">All incidents</Link>
              </section>
              <section className="panel" aria-labelledby="inactive-title">
                <h2 id="inactive-title">Inactive facilities</h2>
                {inactive.length === 0 && <p className="quiet">None.</p>}
                <ul>
                  {inactive.map((f) => (
                    <li key={f.id} className="attention">
                      <Link className="link" href={`/dashboard/${f.type}`}>{f.name}</Link>
                      <Status state="Inactive" />
                    </li>
                  ))}
                </ul>
                <Link href="/dashboard/access" className="btn btn-plain">All facilities</Link>
              </section>
              <section className="panel figures" aria-labelledby="counts-title">
                <h2 id="counts-title">In numbers</h2>
                <dl className="facts">
                  <div><dt>Active facilities</dt><dd>{stats.active_hospitals + stats.active_police_stations}<small>{count(stats.active_hospitals, "hospital")}, {count(stats.active_police_stations, "police station")}</small></dd></div>
                  <div><dt>Open incidents</dt><dd>{stats.active_incidents}</dd></div>
                  <div><dt>Resolved</dt><dd>{stats.resolved_incidents}</dd></div>
                  <div><dt>Dispatches</dt><dd>{stats.total_dispatches}</dd></div>
                </dl>
              </section>
            </div>
          </>
        )}
      </LoadState>
    </>
  )
}
