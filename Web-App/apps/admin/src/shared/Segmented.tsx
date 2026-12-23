"use client"

import { useLayoutEffect, useRef } from "react"

export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const group = ref.current!
    const place = () => {
      const on = group.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (!on) return
      group.style.setProperty("--x", `${on.offsetLeft}px`)
      group.style.setProperty("--w", `${on.offsetWidth}px`)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(group)
    return () => observer.disconnect()
  })

  return (
    <div ref={ref} className="segmented glass" role="group" aria-label={label}>
      <span className="thumb" aria-hidden="true" />
      {options.map(([key, text]) => (
        <button key={key} type="button" aria-pressed={key === value} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </div>
  )
}
