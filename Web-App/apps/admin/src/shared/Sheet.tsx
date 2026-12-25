"use client"

import { useContext, useEffect, useId, useLayoutEffect, useRef, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { Off } from "./load"

// Sheets with a URL (?incident=3), so Back closes them.
export function openSheet(key: string, value: string | number) {
  const url = new URL(window.location.href)
  url.searchParams.set(key, String(value))
  window.history.pushState({ sheet: true }, "", url)
}

export function closeSheet(key: string) {
  if (window.history.state?.sheet) return window.history.back()
  const url = new URL(window.location.href)
  url.searchParams.delete(key)
  window.history.replaceState(null, "", url)
}

/** A modal <dialog>: the browser traps focus in it. It is open for as long as it is mounted. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const closing = useRef(false)
  // Only a press that begins outside closes: selecting text may end outside, and the sheet has a rim.
  const outside = useRef(false)
  const off = useContext(Off)
  // Once only: Chrome can fire both `cancel` and `close` for one Esc, which would go back twice.
  const close = () => {
    if (closing.current) return
    closing.current = true
    onClose()
  }

  useLayoutEffect(() => {
    const dialog = ref.current!
    const opener = document.activeElement as HTMLElement | null
    closing.current = false
    dialog.showModal()
    // On the title, so a screen reader says where you are and no button gets a ring after a click.
    ;(dialog.querySelector<HTMLElement>("[data-focus]") ?? dialog.querySelector("h2")!).focus()
    return () => {
      dialog.close()
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])

  // A finished action removes the button that had focus.
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.contains(document.activeElement)) dialog.querySelector("h2")!.focus()
  })

  // In <body>, outside the page's switched-off fieldset: Close must always work.
  return createPortal(
    <dialog
      ref={ref}
      className="sheet glass"
      data-refract
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClose={(e) => {
        if (!e.currentTarget.open && e.currentTarget.isConnected) close()
      }}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        outside.current = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
      }}
      onClick={(e) => {
        if (outside.current && e.target === e.currentTarget) close()
      }}
    >
      <div className="sheet-scroll">
        <div className="sheet-head">
          <h2 id={titleId} tabIndex={-1}>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={close}>
            <X className="icon" aria-hidden="true" />
          </button>
        </div>
        <fieldset disabled={off} className="contents-set">
          <div className="sheet-body">{children}</div>
        </fieldset>
      </div>
    </dialog>,
    document.body,
  )
}
