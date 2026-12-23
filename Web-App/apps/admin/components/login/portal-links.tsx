const PORTALS = [
  ["Hospital portal", process.env.NEXT_PUBLIC_HOSPITAL_URL],
  ["Police portal", process.env.NEXT_PUBLIC_POLICE_URL],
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
