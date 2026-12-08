import { Fragment } from 'react'

/**
 * Long unspaced text (file names, emails, order ids) that may wrap only at natural points:
 * after _ - . / @ and before a capital in camelCase. Never splits letters inside a word,
 * and the <wbr> hints don't change the text when it is copied.
 */
export default function Wrappable({ text }) {
  const s = String(text ?? '')
  const parts = s.split(/(?<=[_\-./@])|(?<=[a-z])(?=[A-Z])/)
  return parts.map((p, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {p}
    </Fragment>
  ))
}
