'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/toaster"
import { ChevronDown, LayoutDashboard, LogOut, Menu, Pencil, X } from 'lucide-react'
import { HiOutlineBriefcase, HiOutlineChatBubbleLeftRight, HiOutlineEnvelope, HiOutlineNewspaper, HiOutlineSparkles, HiOutlineUser } from 'react-icons/hi2'
import { useEffect, useState } from 'react'
import { auth } from '@/lib/firebase'
import { onAuthStateChanged, signOut, User } from 'firebase/auth'
import { ToptalBadge } from '@/components/ToptalBadge'
import { cn } from '@/lib/utils'

const primaryLinks = [
  { href: '/about', label: 'About', icon: HiOutlineUser },
  { href: '/portfolio', label: 'Portfolio', icon: HiOutlineBriefcase },
  { href: '/blog', label: 'Blog', icon: HiOutlineNewspaper },
  { href: 'https://visualcns.com', label: 'CNS', icon: HiOutlineSparkles },
  {
    href: 'mailto:jide.pinheiro@gmail.com',
    label: 'jide.pinheiro@gmail.com',
    icon: HiOutlineEnvelope,
    labelClassName: 'normal-case tracking-normal break-all',
  },
  { href: 'https://wa.me/234907153197', label: 'WhatsApp', icon: HiOutlineChatBubbleLeftRight },
]

type NavChild = { label: string; href: string }
type NavItem = { label: string; href?: string; children?: NavChild[] }

const navItems: NavItem[] = [
  { label: 'Me', href: '/about' },
  {
    label: 'Products',
    children: [
      { label: 'Portfolio', href: '/portfolio' },
      { label: 'CNS', href: 'https://visualcns.com' },
    ],
  },
  { label: 'Causes', href: '#' },
  { label: 'Blog', children: [{ label: 'All posts', href: '/blog' }] },
  { label: 'Speaking', href: '#' },
  { label: 'FAQs', href: '#' },
  { label: 'Media', href: '#' },
  { label: 'Contact', href: '/contact' },
]

const textLinkStyles = 'underline decoration-border underline-offset-4 transition-colors hover:text-blue-600 hover:decoration-blue-600'

const headerLinkStyles =
  'inline-flex items-center gap-1 rounded-sm py-2 transition-colors hover:text-header-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-header-accent focus-visible:ring-offset-4 focus-visible:ring-offset-header'

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      router.push('/')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const isActiveLink = (href?: string) => {
    if (!href || !href.startsWith('/')) return false
    return href === '/' ? pathname === '/' : pathname.startsWith(href)
  }

  const isNavItemActive = (item: NavItem) =>
    item.children ? item.children.some(({ href }) => isActiveLink(href)) : isActiveLink(item.href)

  const closeMobileMenu = () => setIsMobileMenuOpen(false)

  const userMenu = user ? (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'overflow-hidden h-8 w-8 rounded border border-header-foreground/30 text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground',
          )}
        >
          {user.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || 'Profile'} className="w-full h-full object-cover" />
          ) : (
            <HiOutlineUser className="w-4 h-4" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 text-[10px] uppercase tracking-[0.2em]">
        <div className="px-2 py-1.5 text-foreground truncate border-b border-border/50 mb-1">
          {user.email}
        </div>
        <DropdownMenuItem asChild>
          <Link href="/admin" className="flex items-center gap-2 cursor-pointer">
            <LayoutDashboard className="w-4 h-4" />
            Admin Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/admin/portfolio" className="flex items-center gap-2 cursor-pointer">
            <Pencil className="w-4 h-4" />
            Edit Portfolio
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive">
          <LogOut className="w-4 h-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : null

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 bg-header text-header-foreground">
        <nav aria-label="Primary" className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
          <Link
            href="/"
            aria-label="Jide Pinheiro home"
            className="block shrink-0 w-fit rounded-sm transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-header-accent focus-visible:ring-offset-4 focus-visible:ring-offset-header"
          >
            <Image
              src="/images/jide-pinheiro-logo.png"
              alt=""
              width={1254}
              height={1254}
              priority
              unoptimized
              className="h-12 w-12 object-contain"
            />
          </Link>

          <ul className="hidden md:flex items-center gap-x-6 text-[13px] uppercase tracking-[0.12em] xl:gap-x-8 xl:text-sm">
            {navItems.map((item) => {
              const isActive = isNavItemActive(item)

              if (item.children) {
                return (
                  <li key={item.label}>
                    <DropdownMenu>
                      <DropdownMenuTrigger className={cn(headerLinkStyles, isActive && 'text-header-accent')}>
                        {item.label}
                        <ChevronDown aria-hidden="true" className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="min-w-44 text-[11px] uppercase tracking-[0.15em]">
                        {item.children.map((child) => (
                          <DropdownMenuItem key={child.label} asChild>
                            <Link href={child.href} className="cursor-pointer">
                              {child.label}
                            </Link>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                )
              }

              return (
                <li key={item.label}>
                  <Link
                    href={item.href ?? '#'}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(headerLinkStyles, isActive && 'text-header-accent')}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="flex items-center gap-2">
            {userMenu}
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground md:hidden"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              <span className="sr-only">{isMobileMenuOpen ? 'Close menu' : 'Open menu'}</span>
            </Button>
          </div>
        </nav>

        {isMobileMenuOpen && (
          <nav id="mobile-navigation" aria-label="Mobile" className="border-t border-header-foreground/20 md:hidden">
            <ul className="mx-auto max-w-7xl px-4 text-base uppercase tracking-[0.12em]">
              {navItems.map((item) => {
                const isActive = isNavItemActive(item)

                if (item.children) {
                  return (
                    <li key={item.label} className="border-b border-header-foreground/20 py-2">
                      <p className="py-2 text-header-foreground/80">{item.label}</p>
                      <ul className="pl-4">
                        {item.children.map((child) => (
                          <li key={child.label}>
                            <Link href={child.href} onClick={closeMobileMenu} className="block py-2 hover:text-header-accent">
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  )
                }

                return (
                  <li key={item.label} className="border-b border-header-foreground/20">
                    <Link
                      href={item.href ?? '#'}
                      onClick={closeMobileMenu}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn('block py-4 hover:text-header-accent', isActive && 'text-header-accent')}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}
      </header>

      <div className="flex min-h-screen min-w-0 flex-col">
        <main className="min-w-0 flex-1">{children}</main>

        <footer className="mt-20 px-4 pb-8 md:px-8">
        <div className="mx-auto max-w-6xl min-w-0 border-t border-b border-foreground py-10 md:py-14">
          <div className="grid min-w-0 gap-10 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)] md:gap-16">
            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.2em] text-foreground">Contact</p>
              <div className="scale-[0.5] origin-top-left -mb-20">
                <ToptalBadge />
              </div>
              <p className="max-w-[220px] text-[11px] leading-5 text-foreground">
                Selected as Toptal top 3% talent for the combination of strategic thinking, design rigor, and digital
                execution.
              </p>
            </div>
            <div className="min-w-0 space-y-8">
              <p className="max-w-3xl text-2xl leading-10">
                Brand consulting across positioning, messaging, and digital expression.
              </p>
              <div className="grid min-w-0 gap-4 border-t border-border pt-5 md:grid-cols-5">
                {primaryLinks.filter(({ href }) => !href.startsWith('mailto:')).map(({ href, label }) => (
                  <Link
                    key={label}
                    href={href}
                    className={`min-w-0 text-sm uppercase tracking-[0.15em] text-foreground ${textLinkStyles}`}
                  >
                    {label}
                  </Link>
                ))}
              </div>
              <div className="grid min-w-0 gap-4 border-t border-border pt-5 md:grid-cols-4">
                <a href="mailto:jide.pinheiro@gmail.com" className={`min-w-0 break-words text-sm text-foreground [overflow-wrap:anywhere] ${textLinkStyles}`}>
                  jide.pinheiro@gmail.com
                </a>
                <Link href="https://www.linkedin.com/in/jidepinheiro/" className={`text-sm text-foreground ${textLinkStyles}`}>
                  LinkedIn
                </Link>
                <Link href="https://github.com/Cybvr" className={`text-sm text-foreground ${textLinkStyles}`}>
                  GitHub
                </Link>
                <Link href="https://www.toptal.com/designers/resume/jidepinheiro" className={`text-sm text-foreground ${textLinkStyles}`}>
                  Toptal
                </Link>
              </div>
              <div className="grid gap-3 border-t border-border pt-5 text-sm text-foreground md:grid-cols-[minmax(0,1fr)_auto]">
                <p>Jide Pinheiro</p>
                <p>(c) {new Date().getFullYear()}</p>
              </div>
            </div>
          </div>
        </div>
      </footer>
      </div>

      <Toaster />
    </div>
  )
}
