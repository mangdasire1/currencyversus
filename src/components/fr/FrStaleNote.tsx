import { PV } from "@/components/pilot/palette"
import { FR_SAVED_DATA } from "@/lib/pilot-format-fr"

// Shown on the French gold page and home when a check for newer data failed
// and saved values are on screen (conversion status "stale").
export function FrStaleNote() {
  return (
    <p role="status" className="text-sm" style={{ color: PV.up }}>
      {FR_SAVED_DATA}
    </p>
  )
}
