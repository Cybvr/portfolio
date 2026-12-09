'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const items = [
  { label: 'Home', href: '/admin' },
  { label: 'Writing', href: '/admin/blog' },
  { label: 'Portfolio', href: '/admin/portfolio' },
]

export function AdminNav() {
  const pathname = usePathname() ?? ''

  return (
    <nav
      aria-label="Admin sections"
      className="flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border bg-card p-1"
    >
      {items.map((item) => {
        const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-widest transition-colors',
              active ? 'bg-foreground text-background' : 'text-foreground hover:bg-muted'
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
