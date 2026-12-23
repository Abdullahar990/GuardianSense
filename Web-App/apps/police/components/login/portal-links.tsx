const PORTALS = [
  ["Admin portal", process.env.NEXT_PUBLIC_ADMIN_URL],
  ["Hospital portal", process.env.NEXT_PUBLIC_HOSPITAL_URL],
]

export function PortalLinks() {
  return (
    <nav aria-label="Other portals" className="flex flex-wrap justify-center gap-4 text-sm">
      {PORTALS.map(
        ([name, url]) =>
          url && (
            <a key={name} href={url} className="font-medium text-gray-700 underline hover:text-gray-900">
              {name}
            </a>
          ),
      )}
    </nav>
  )
}
