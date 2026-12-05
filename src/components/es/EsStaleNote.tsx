import { PV } from "@/components/pilot/palette"
import { ES_SAVED_DATA } from "@/lib/pilot-format-es"

// Shown on the Spanish gold page and home when a check for newer data failed
// and saved values are on screen (conversion status "stale").
export function EsStaleNote() {
  return (
    <p role="status" className="text-sm" style={{ color: PV.up }}>
      {ES_SAVED_DATA}
    </p>
  )
}
