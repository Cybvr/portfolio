'use client'

import { useEffect, useState } from 'react'

// Project slugs that require a password to view.
const PROTECTED = ['jack-daniels']
const PASSWORD = process.env.NEXT_PUBLIC_CASE_PASSWORD

export function PasswordGate({ projectId, children }: { projectId: string; children: React.ReactNode }) {
  const isProtected = PROTECTED.includes(projectId)
  const [ready, setReady] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!isProtected) {
      setUnlocked(true)
    } else if (sessionStorage.getItem(`unlocked:${projectId}`) === '1') {
      setUnlocked(true)
    }
    setReady(true)
  }, [projectId, isProtected])

  if (!ready) return null
  if (unlocked) return <>{children}</>

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (PASSWORD && value === PASSWORD) {
      sessionStorage.setItem(`unlocked:${projectId}`, '1')
      setUnlocked(true)
    } else {
      setError(true)
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">Protected case study</h1>
          <p className="text-sm text-foreground/60">Enter the password to view this project.</p>
        </div>
        <input
          type="password"
          value={value}
          autoFocus
          onChange={(e) => { setValue(e.target.value); setError(false) }}
          placeholder="Password"
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-center outline-none ring-primary/30 focus:ring-2"
        />
        {error && <p className="text-sm text-destructive">Incorrect password.</p>}
        <button type="submit" className="w-full rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition hover:opacity-90">
          Unlock
        </button>
      </form>
    </div>
  )
}
