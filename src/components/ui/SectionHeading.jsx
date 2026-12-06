import { Link } from 'react-router-dom'
import Reveal from './Reveal'

export default function SectionHeading({ eyebrow, title, description, action, align = 'between' }) {
  return (
    <Reveal
      className={`mb-10 flex flex-col gap-5 md:mb-14 ${align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}
    >
      <div className={align === 'center' ? 'max-w-xl' : 'max-w-2xl'}>
        {eyebrow && (
          <p className="label mb-4 flex items-center gap-3 text-espresso/70">
            <span className="h-px w-8 bg-champagne" aria-hidden />
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-[2.25rem] leading-[1.05] font-normal tracking-tight sm:text-5xl lg:text-[3.5rem]">{title}</h2>
        {description && <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-espresso/75">{description}</p>}
      </div>
      {action && (
        <Link to={action.to} className="label link-underline shrink-0 self-start text-espresso md:self-auto">
          {action.label}
        </Link>
      )}
    </Reveal>
  )
}
