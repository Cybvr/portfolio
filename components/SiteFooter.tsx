import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

type FooterLink = { label: string; href: string }

const practiceLinks: FooterLink[] = [
  { label: 'About', href: '/about' },
  { label: 'Case Studies', href: '/portfolio' },
  { label: 'VisualCNS', href: 'https://visualcns.com' },
  { label: 'Pasive', href: 'https://pasive.cc' },
]

const writingLinks: FooterLink[] = [
  { label: 'Blog', href: '/blog' },
  { label: 'Speaking', href: '/blog/category/speaking' },
  { label: 'Media', href: '/media' },
  { label: 'Contact', href: '/contact' },
]

const connectLinks: FooterLink[] = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jidepinheiro/' },
  { label: 'GitHub', href: 'https://github.com/Cybvr' },
  { label: 'Toptal', href: 'https://www.toptal.com/designers/resume/jidepinheiro' },
  { label: 'WhatsApp', href: 'https://wa.me/234907153197' },
]

const isExternalLink = (href: string) => href.startsWith('http')

function FooterLinkItem({ href, label }: FooterLink) {
  const isExternal = isExternalLink(href)

  return (
    <li>
      <Link
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className="inline-flex items-center gap-1 rounded-sm py-1 text-base text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {label}
        {isExternal && (
          <>
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </>
        )}
      </Link>
    </li>
  )
}

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <nav aria-label={title} className="space-y-4">
      <h2 className="flex items-center gap-3 text-sm uppercase tracking-[0.2em] text-foreground">
        {title}
        <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-foreground to-transparent" />
      </h2>
      <ul className="space-y-1">
        {links.map((link) => (
          <FooterLinkItem key={link.label} {...link} />
        ))}
      </ul>
    </nav>
  )
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-muted text-foreground">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-8 md:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,1fr))] md:gap-10 md:px-12 md:py-20">
        <div className="space-y-5">
          <Link
            href="/"
            aria-label="Jide Pinheiro home"
            className="block w-fit rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image
              src="/images/jide-pinheiro-logo.png"
              alt=""
              width={1254}
              height={1254}
              unoptimized
              className="h-14 w-14 object-contain"
            />
          </Link>
          <p className="max-w-xs text-lg leading-7">
            Brand consulting across positioning, messaging, and digital expression.
          </p>
          <Link
            href="mailto:jide.pinheiro@gmail.com"
            className="inline-block text-base font-medium underline decoration-border underline-offset-4 transition-colors hover:text-primary"
          >
            Email me
          </Link>
        </div>

        <FooterColumn title="Practice" links={practiceLinks} />
        <FooterColumn title="Writing" links={writingLinks} />
        <FooterColumn title="Connect" links={connectLinks} />
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm sm:px-8 md:flex-row md:items-center md:justify-between md:px-12">
          <p>Jide Pinheiro</p>
          <p>{`© ${new Date().getFullYear()}`}</p>
        </div>
      </div>
    </footer>
  )
}
