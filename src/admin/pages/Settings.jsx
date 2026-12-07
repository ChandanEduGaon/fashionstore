import { useState } from 'react'
import { KeyRound, LogOut, ShieldCheck } from 'lucide-react'
import { admin } from '../api'
import { useAdminAuth } from '../AdminAuth'
import { Button, Card, ErrorNote, Field, Input, PageHeader, useFeedback } from '../ui'

function strength(pw) {
  let s = 0
  if (pw.length >= 10) s++
  if (pw.length >= 14) s++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return Math.min(4, s)
}
const LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']

export default function Settings() {
  const { admin: me, logout } = useAdminAuth()
  const { toast } = useFeedback()
  const [form, setForm] = useState({ current: '', next: '', again: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const s = form.next ? (form.next.length < 10 ? 0 : strength(form.next)) : null

  async function change(e) {
    e.preventDefault()
    setError(null)
    if (!form.current) return setError(new Error('Enter your current password.'))
    if (form.next.length < 10) return setError(new Error('The new password needs at least 10 characters.'))
    if (form.next !== form.again) return setError(new Error('The new passwords don’t match.'))
    setBusy(true)
    try {
      await admin('/auth/password', { method: 'POST', body: { current_password: form.current, new_password: form.next } })
      setForm({ current: '', next: '', again: '' })
      toast('Password changed. Other sessions were signed out.')
    } catch (err) {
      setError(err.status === 401 || err.status === 400 ? new Error(err.message || 'Your current password is wrong.') : err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader eyebrow="Account" title="Settings" description="Your admin account and security." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card title="Change password" description="At least 10 characters. Changing it signs out your other sessions.">
          <form onSubmit={change} noValidate className="max-w-md space-y-5">
            <input type="email" autoComplete="username" value={me?.email || ''} readOnly hidden />
            <Field label="Current password" htmlFor="pw-current">
              <Input id="pw-current" type="password" autoComplete="current-password" value={form.current} onChange={(e) => setForm((f) => ({ ...f, current: e.target.value }))} />
            </Field>
            <Field label="New password" htmlFor="pw-new">
              <Input id="pw-new" type="password" autoComplete="new-password" value={form.next} onChange={(e) => setForm((f) => ({ ...f, next: e.target.value }))} />
              {s != null && (
                <div className="mt-2 flex items-center gap-3">
                  <div className="grid flex-1 grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <span key={i} className={`h-1 rounded-full ${i <= s ? (s >= 3 ? 'bg-espresso' : 'bg-champagne') : 'bg-espresso/10'}`} />
                    ))}
                  </div>
                  <span className="w-16 text-right text-xs text-espresso/60">{LABELS[s]}</span>
                </div>
              )}
            </Field>
            <Field label="Repeat new password" htmlFor="pw-again" error={form.again && form.again !== form.next ? 'Doesn’t match yet' : null}>
              <Input id="pw-again" type="password" autoComplete="new-password" value={form.again} onChange={(e) => setForm((f) => ({ ...f, again: e.target.value }))} />
            </Field>
            <ErrorNote error={error} />
            <Button type="submit" variant="primary" icon={KeyRound} loading={busy}>
              Change password
            </Button>
          </form>
        </Card>

        <div className="space-y-6">
          <Card title="Signed in as">
            <p className="font-medium">{me?.name || 'Admin'}</p>
            <p className="text-sm text-espresso/60">{me?.email}</p>
            {me?.role && <p className="mt-2 text-xs text-espresso/50 capitalize">{me.role}</p>}
            <Button className="mt-5 w-full" icon={LogOut} onClick={logout}>
              Sign out
            </Button>
          </Card>
          <Card>
            <div className="flex gap-3">
              <ShieldCheck size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-champagne" aria-hidden />
              <div className="text-xs leading-relaxed text-espresso/65">
                <p>Sessions last 12 hours. Five wrong passwords lock an account for 15 minutes.</p>
                <p className="mt-2">
                  Admin accounts are managed on the server with <code className="rounded bg-espresso/[0.06] px-1 py-0.5">npm run admin -- create | reset-password | disable | enable | list</code>.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
