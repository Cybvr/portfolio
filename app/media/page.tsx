import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Media',
  description: 'Press, interviews, and media appearances by Jide Pinheiro.',
}

export default function MediaPage() {
  return (
    <div className="w-full bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 md:px-12 md:py-16">
        <section className="grid gap-8 border-t border-b border-foreground py-8 md:gap-10 md:py-10">
          <p className="text-sm uppercase tracking-[0.2em] text-foreground">Media</p>
          <p className="border-t border-border pt-5 text-sm text-foreground">Nothing here yet.</p>
        </section>
      </div>
    </div>
  )
}
