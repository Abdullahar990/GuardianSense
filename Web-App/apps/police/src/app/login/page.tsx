import { ActivityIcon, RadioIcon, FileTextIcon, PoliceBadgeIcon } from "../../../components/shared/icons"
import { FeatureItem } from "../../../components/login/feature-item"
import { PortalLinks } from "../../../components/login/portal-links"
import { PoliceLoginForm } from "../../../components/login/police-login-form"

export default function PoliceLoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Main Content */}
      <main className="flex min-h-screen flex-col lg:flex-row">
        {/* Left Side - Branding */}
        <div className="flex-1 flex flex-col justify-center px-4 sm:px-12 lg:px-20 py-12">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center">
              <PoliceBadgeIcon className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-blue-700">GuardianSense</h1>
              <p className="text-gray-600 text-sm">Police Center</p>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Police
            <br />
            Access Portal
          </h2>
          <p className="text-gray-600 mb-10 max-w-md">
            A portal where a police station follows incidents and records its response.
          </p>

          {/* Features */}
          <div className="space-y-4 mb-10 max-w-lg">
            <FeatureItem
              icon={<ActivityIcon className="h-6 w-6 text-blue-700" />}
              title="Active Incidents"
              description="See incidents that are not resolved yet"
            />
            <FeatureItem
              icon={<RadioIcon className="h-6 w-6 text-blue-700" />}
              title="Dispatches"
              description="Assign an incident to your station and update its status"
            />
            <FeatureItem
              icon={<FileTextIcon className="h-6 w-6 text-blue-700" />}
              title="Case History"
              description="Look back at your station's dispatches"
            />
          </div>

          <PortalLinks />
        </div>

        {/* Right Side - Login Form */}
        <div className="flex-1 flex items-center justify-center p-4 sm:p-12">
          <PoliceLoginForm />
        </div>
      </main>
    </div>
  )
}
