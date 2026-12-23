"use client"

import { portal } from "@/portal"
import { Chrome } from "@/shared/Chrome"
import { Password } from "@/shared/Password"
import { Status } from "@/shared/status"

export default function AccountPage() {
  return (
    <Chrome portal={portal}>
      {(hospital) => (
        <>
          <h1>Account</h1>
          <div className="columns">
            <section className="panel" aria-labelledby="details-title">
              <h2 id="details-title">{hospital.hospital_name}</h2>
              <p><Status state="Active" /></p>
              <dl className="facts">
                <div><dt>Email</dt><dd>{hospital.email}</dd></div>
                <div><dt>Phone</dt><dd>{hospital.phone}</dd></div>
                <div><dt>Location</dt><dd>{hospital.address}, {hospital.city}</dd></div>
                <div><dt>Bed capacity</dt><dd>{hospital.bed_capacity} beds</dd></div>
              </dl>
            </section>
            <Password />
          </div>
        </>
      )}
    </Chrome>
  )
}
