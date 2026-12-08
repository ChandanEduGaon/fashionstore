/**
 * Text that wraps only at spaces between whole words.
 * Browsers may wrap a line right after a hyphen ("3-" | "6yrs") and leave a lone bracket on a line;
 * no CSS setting stops that, so hyphenated words and short bracketed parts like "( 3-6yrs )"
 * are kept on one line here.
 */
export default function KeepWords({ text }) {
  const s = String(text ?? '')
  if (!/[-–(]/.test(s)) return s
  // Short bracketed groups (spaces inside included) or words containing a hyphen/dash.
  const parts = s.split(/(\(\s*[^()]{1,24}?\s*\)|\S*[-–]\S*)/)
  return parts.map((p, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {p}
      </span>
    ) : (
      p
    ),
  )
}
