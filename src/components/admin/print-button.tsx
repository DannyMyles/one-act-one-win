"use client"

import { Printer } from "lucide-react"

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-green btn-sm">
      <Printer size={15} /> Print or save as PDF
    </button>
  )
}
