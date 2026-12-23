"use client"

import { portal } from "@/portal"
import { Chrome } from "@/shared/Chrome"

export default function AccountPage() {
  return (
    <Chrome portal={portal}>
      {(admin) => (
        <>
          <h1>Account</h1>
          <div className="columns">
            <section className="panel" aria-labelledby="details-title">
              <h2 id="details-title">{admin.name}</h2>
              <dl className="facts">
                <div><dt>Email</dt><dd>{admin.email}</dd></div>
                <div><dt>Role</dt><dd>Administrator</dd></div>
                <div><dt>Session</dt><dd>Ends 8 hours after sign-in</dd></div>
              </dl>
            </section>
          </div>
        </>
      )}
    </Chrome>
  )
}
