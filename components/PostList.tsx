'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'

export interface PostListItem {
  id: string
  href: string
  title: string
  meta?: string
  date?: string
  thumbnail?: string
  excerpt?: string
}

interface PostListProps {
  items: PostListItem[]
  loading?: boolean
  loadingLabel?: string
  emptyLabel?: string
  variant?: 'list' | 'grid' | 'cards'
}

function cardRatio(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  }
  return 0.66 + (hash % 35) / 100
}

function CardThumbnail({ src, alt, id }: { src?: string; alt: string; id: string }) {
  const ratio = cardRatio(id)

  return (
    <div className="relative w-full overflow-hidden bg-muted" style={{ aspectRatio: ratio }}>
      {src && (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover"
        />
      )}
    </div>
  )
}

export function PostList({
  items,
  loading,
  loadingLabel = 'Loading…',
  emptyLabel = 'Nothing here yet.',
  variant = 'list',
}: PostListProps) {
  if (loading) {
    return <p className="border-t border-border py-5 text-sm text-foreground">{loadingLabel}</p>
  }

  if (items.length === 0) {
    return <p className="border-t border-border py-5 text-sm text-foreground">{emptyLabel}</p>
  }

  if (variant === 'grid') {
    return (
      <div className="min-w-0 columns-1 gap-6 md:columns-3">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group mb-6 flex min-w-0 break-inside-avoid flex-col bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <CardThumbnail src={item.thumbnail} alt={item.title} id={item.id} />
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="line-clamp-2 text-lg leading-tight text-foreground transition-colors group-hover:text-primary">
                {item.title}
              </h3>
              {item.meta && (
                <p className="truncate text-[11px] uppercase tracking-[0.15em] text-foreground">{item.meta}</p>
              )}
              {item.date && <p className="text-sm text-foreground">{item.date}</p>}
            </div>
          </Link>
        ))}
      </div>
    )
  }

  if (variant === 'cards') {
    return (
      <div className="grid gap-5 sm:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-muted/40 transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-muted">
              {item.thumbnail && (
                <Image
                  src={item.thumbnail}
                  alt={item.title}
                  fill
                  sizes="(min-width: 640px) 30vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              )}
            </div>
            <div className="flex flex-1 flex-col gap-2.5 p-4">
              <div className="flex items-baseline justify-between gap-3 text-[10px] uppercase tracking-[0.12em] text-foreground">
                {item.meta && <span className="truncate">{item.meta}</span>}
                {item.date && <span className="ml-auto shrink-0">{item.date}</span>}
              </div>
              <h3 className="line-clamp-2 text-lg leading-snug text-foreground transition-colors group-hover:text-primary">
                {item.title}
              </h3>
              {item.excerpt && (
                <p className="line-clamp-2 text-sm leading-6 text-foreground/70">{item.excerpt}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    )
  }

  return (
    <div className="border-t border-border">
      {items.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-4 transition-colors hover:text-primary md:gap-6"
        >
          {item.thumbnail && (
            <div className="relative h-14 w-20 shrink-0 overflow-hidden border border-border bg-muted">
              <Image src={item.thumbnail} alt={item.title} fill sizes="80px" className="object-cover" />
            </div>
          )}
          <div className="min-w-0 space-y-1">
            <h3 className="truncate text-lg text-foreground md:text-xl">{item.title}</h3>
            {item.meta && (
              <p className="truncate text-[11px] uppercase tracking-[0.15em] text-foreground">{item.meta}</p>
            )}
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-foreground transition-transform group-hover:translate-x-1" />
        </Link>
      ))}
    </div>
  )
}
