"use client"

import type React from "react"
import { Shell } from "../../../components/dashboard/shell"
import { HospitalIcon, PhoneIcon, EmailIcon, LocationIcon } from "../../../components/shared/icons"

function FacilityInfoItem({
  icon,
  label,
  value,
  iconBgColor,
}: {
  icon: React.ReactNode
  label: string
  value: string
  iconBgColor: string
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-10 h-10 rounded-lg ${iconBgColor} flex items-center justify-center`}>{icon}</div>
      <div>
        <p className="text-xs text-gray-600">{label}</p>
        <p className="break-all text-sm font-medium text-gray-900">{value}</p>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <Shell active="Profile">
      {(hospital) => (
        <>
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Hospital Profile</h1>
            <p className="text-gray-600">The details on your account</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center mb-4">
                  <HospitalIcon className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{hospital.hospital_name}</h2>
                <p className="text-gray-600">Medical Center</p>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600 text-sm">Capacity</span>
                <span className="text-gray-900 font-medium text-sm">{hospital.bed_capacity} Beds</span>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Facility Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FacilityInfoItem icon={<HospitalIcon className="w-5 h-5 text-teal-700" />} label="Hospital Name" value={hospital.hospital_name} iconBgColor="bg-teal-100" />
                <FacilityInfoItem icon={<EmailIcon className="w-5 h-5 text-teal-700" />} label="Email" value={hospital.email} iconBgColor="bg-teal-100" />
                <FacilityInfoItem icon={<PhoneIcon className="w-5 h-5 text-green-800" />} label="Phone" value={hospital.phone} iconBgColor="bg-green-100" />
                <FacilityInfoItem icon={<LocationIcon className="w-5 h-5 text-orange-500" />} label="Location" value={`${hospital.address}, ${hospital.city}`} iconBgColor="bg-orange-100" />
              </div>
            </div>
          </div>
        </>
      )}
    </Shell>
  )
}
