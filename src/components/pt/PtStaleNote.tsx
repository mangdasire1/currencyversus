import { PV } from "@/components/pilot/palette"
import { PT_SAVED_DATA } from "@/lib/pilot-format-pt"

// Shown on the Portuguese gold page and home when a check for newer data
// failed and saved values are on screen (conversion status "stale").
export function PtStaleNote() {
  return (
    <p role="status" className="text-sm" style={{ color: PV.up }}>
      {PT_SAVED_DATA}
    </p>
  )
}
