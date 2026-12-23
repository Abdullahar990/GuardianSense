import { ShieldIcon, ActivityIcon, BarChart3Icon } from "../../../components/shared/icons"
import { FeatureItem } from "../../../components/login/feature-item"
import { PortalLinks } from "../../../components/login/portal-links"
import { AdminLoginForm } from "../../../components/login/admin-login-form"
import { Footer } from "../../../components/shared/footer"

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-50 flex flex-col">
      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 lg:py-12">
        <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Side - Branding */}
          <div className="space-y-8">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-violet-500 rounded-xl flex items-center justify-center shadow-lg shadow-violet-200">
                <ShieldIcon className="w-8 h-8 text-white" />
              </div>
              <span className="text-3xl font-bold text-violet-700">GuardianSense</span>
            </div>

            {/* Title - Dark text for light background */}
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold text-gray-900">Administrator Portal</h1>
              <p className="text-gray-600">Manage hospital and police station accounts</p>
            </div>

            {/* Features */}
            <div className="space-y-5">
              <FeatureItem
                icon={<ShieldIcon className="w-5 h-5" />}
                title="Account approval"
                description="Turn hospital and police station accounts on or off"
              />
              <FeatureItem
                icon={<ActivityIcon className="w-5 h-5" />}
                title="Incident overview"
                description="See incidents, dispatches and recent activity"
              />
              <FeatureItem
                icon={<BarChart3Icon className="w-5 h-5" />}
                title="Reports"
                description="Incident and dispatch counts with a list of recent incidents"
              />
            </div>

            <PortalLinks />
          </div>
          {/* Right Side - Login Form */}
          <div className="flex justify-center lg:justify-end">
            <AdminLoginForm />
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}
