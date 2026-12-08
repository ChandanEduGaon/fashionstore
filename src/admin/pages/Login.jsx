import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, LoaderCircle, Lock } from 'lucide-react'
import { useAdminAuth } from '../AdminAuth'
import { ErrorNote, Field, Input } from '../ui'
import { LogoImage } from '../../components/ui/Logo'

export default function Login() {
  const { login, expired } = useAdminAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function submit(e) {
    e.preventDefault()
    if (!email.trim() || !password) return setError(new Error('Enter your email and password.'))
    setBusy(true)
    setError(null)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(err.status === 401 ? new Error('That email and password don’t match.') : err)
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-espresso p-12 text-ivory lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full border border-champagne/20" aria-hidden />
        <div className="absolute -right-10 -bottom-40 h-[28rem] w-[28rem] rounded-full border border-champagne/10" aria-hidden />
        <LogoImage light className="relative h-14 self-start" />
        <div className="relative">
          <p className="label text-champagne">Store admin</p>
          <h1 className="mt-5 font-serif text-6xl leading-[1.02]">
            Everything behind
            <br />
            the <em className="text-champagne italic">shelf.</em>
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/65">Products, files, orders, customers and coupons for www.ivanas.store, in one place.</p>
        </div>
        <p className="text-xs text-ivory/40">Sessions last 12 hours. Five wrong passwords lock the account for 15 minutes.</p>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <motion.form initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} onSubmit={submit} noValidate className="w-full max-w-sm">
          <LogoImage variant="icon" alt="Ivana’s Store" className="mb-10 h-10 lg:hidden" />
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-espresso text-champagne">
            <Lock size={17} strokeWidth={1.6} aria-hidden />
          </span>
          <h2 className="mt-6 font-serif text-4xl">Sign in</h2>
          <p className="mt-2 text-sm text-espresso/60">Use your admin email and password.</p>
          {expired && !error && <p className="mt-4 rounded-lg bg-champagne/15 px-4 py-3 text-sm">Your session ended. Please sign in again.</p>}
          <div className="mt-8 space-y-5">
            <Field label="Email" htmlFor="admin-email">
              <Input id="admin-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
            </Field>
            <Field label="Password" htmlFor="admin-password">
              <div className="relative">
                <Input id="admin-password" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="pr-10" />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1.5 text-espresso/50 hover:text-espresso">
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </Field>
            <ErrorNote error={error} />
            <button type="submit" disabled={busy} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-espresso text-sm font-medium text-ivory transition-colors hover:bg-espresso/90 disabled:opacity-50">
              {busy ? <LoaderCircle size={16} className="animate-spin" aria-label="Signing in" /> : <>Sign in <ArrowRight size={15} aria-hidden /></>}
            </button>
          </div>
          <p className="mt-8 text-xs leading-relaxed text-espresso/50">Forgot the password? Reset it on the server with <code className="rounded bg-espresso/[0.06] px-1.5 py-0.5">npm run admin -- reset-password</code>.</p>
        </motion.form>
      </div>
    </div>
  )
}
