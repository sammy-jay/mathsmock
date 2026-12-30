import { plural } from "@/lib/exam";

/** Offers to email new PINs to the parents who have an address. Nothing shows when that isn't possible. */
export default function EmailLogins({ checked, count, enabled, onChange }: { checked: boolean; count: number; enabled: boolean; onChange: (checked: boolean) => void }) {
  if (!enabled || !count) return null;
  return (
    <label className="switch">
      <span><strong>Email logins to parents</strong><small>{plural(count, "parent or guardian", "parents and guardians")} will get their child’s student ID and PIN.</small></span>
      <input checked={checked} onChange={(event) => onChange(event.target.checked)} role="switch" type="checkbox" />
    </label>
  );
}
