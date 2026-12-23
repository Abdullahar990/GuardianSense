"use client"

import { Shell } from "../../../../components/dashboard/shell"
import { PageTitle } from "../../../../components/dashboard/ui"

export default function SettingsPage() {
  return (
    <Shell>
      {(admin) => (
        <>
          <PageTitle title="Settings" text="Your administrator account" />
          <dl className="max-w-md space-y-4 rounded-xl border border-gray-200 bg-white p-6 text-sm">
            {[
              ["Name", admin.name],
              ["Email", admin.email],
              ["Role", "Administrator"],
              ["Session", "Ends 8 hours after sign-in"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-gray-600">{label}</dt>
                <dd className="break-words font-medium text-gray-900">{value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Shell>
  )
}
