import { cn } from '@/lib/utils'

/**
 * Full-bleed page banner. Drop the matching image into public/images/heroes/
 * (about.jpg, work.jpg, writing.jpg, speaking.jpg, contact.jpg).
 */
export function PageHero({ src, className }: { src: string; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        '-mt-20 h-[44vh] max-h-[540px] min-h-[300px] w-full bg-muted bg-cover bg-center bg-no-repeat',
        className
      )}
      style={{ backgroundImage: `url(${src})` }}
    />
  )
}
