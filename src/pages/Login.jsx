import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, LoaderCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { safeNext } from '../lib/http'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const fade = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -12 }, transition: { duration: 0.4 } }

export default function Login() {
  useDocumentTitle('Sign in')
  const { user, ready, requestCode, verifyCode } = useAuth()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const navigate = useNavigate()

  const [step, setStep] = useState('email') // email | code
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const codeRef = useRef(null)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  useEffect(() => {
    if (step === 'code') setTimeout(() => codeRef.current?.focus(), 300)
  }, [step])

  if (ready && user) return <Navigate to={next} replace />

  async function sendCode(e) {
    e?.preventDefault()
    const value = email.trim()
    if (!EMAIL_RE.test(value)) return setError('Please enter a valid email address.')
    setBusy(true)
    setError('')
    try {
      const r = await requestCode(value)
      setStep('code')
      setCode('')
      setCooldown(r?.resendAfter ?? 60)
    } catch (err) {
      if (err.data?.retryAfter) {
        setStep('code')
        setCooldown(err.data.retryAfter)
      }
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function verify(value = code) {
    if (!/^\d{6}$/.test(value)) return setError('Please enter the 6-digit code.')
    setBusy(true)
    setError('')
    try {
      await verifyCode(email.trim(), value)
      navigate(next, { replace: true })
    } catch (err) {
      setError(err.message)
      setCode('')
      codeRef.current?.focus()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container-luxe flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <span className="mx-auto mb-8 block h-12 w-px bg-champagne" aria-hidden />
          <p className="label text-espresso/70">{step === 'email' ? 'Welcome' : 'Check your inbox'}</p>
          <h1 className="mt-4 font-serif text-5xl leading-none">{step === 'email' ? 'Sign in' : 'Enter your code'}</h1>
          <p className="mx-auto mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-espresso/75">
            {step === 'email' ? (
              'No password needed. We’ll email you a one-time code. New here? We’ll create your account automatically.'
            ) : (
              <>
                We sent a 6-digit code to <span className="font-medium text-espresso">{email.trim()}</span>. It expires in 10 minutes.
              </>
            )}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {step === 'email' ? (
            <motion.form key="email" {...fade} onSubmit={sendCode} noValidate>
              <label htmlFor="login-email" className="label text-[0.625rem] text-espresso/70">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'login-error' : undefined}
                className="mt-2 min-h-12 w-full border-b border-espresso/40 bg-transparent text-base focus:border-espresso focus:outline-none"
                placeholder="you@example.com"
              />
              <button type="submit" disabled={busy} className="btn-primary mt-8 w-full">
                {busy ? <LoaderCircle size={16} className="animate-spin" aria-label="Sending" /> : 'Email me a code'}
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="code"
              {...fade}
              onSubmit={(e) => {
                e.preventDefault()
                verify()
              }}
              noValidate
            >
              <label htmlFor="login-code" className="sr-only">
                6-digit code
              </label>
              <input
                ref={codeRef}
                id="login-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '').slice(0, 6)
                  setCode(v)
                  setError('')
                  if (v.length === 6) verify(v)
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'login-error' : undefined}
                className="min-h-16 w-full border-b border-espresso/40 bg-transparent text-center font-serif text-4xl tracking-[0.6em] tabular-nums focus:border-espresso focus:outline-none"
                placeholder="••••••"
              />
              <button type="submit" disabled={busy || code.length !== 6} className="btn-primary mt-8 w-full">
                {busy ? <LoaderCircle size={16} className="animate-spin" aria-label="Verifying" /> : 'Verify & continue'}
              </button>
              <div className="mt-6 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep('email')
                    setError('')
                  }}
                  className="flex items-center gap-1.5 text-espresso/70 hover:text-espresso"
                >
                  <ArrowLeft size={13} aria-hidden /> Change email
                </button>
                <button type="button" onClick={sendCode} disabled={busy || cooldown > 0} className="underline decoration-champagne underline-offset-4 disabled:no-underline disabled:opacity-60">
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {error && (
          <p id="login-error" role="alert" className="mt-5 border-l-2 border-champagne pl-3 text-sm text-espresso">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
