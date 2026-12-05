'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/toaster"
import { ChevronDown, LayoutDashboard, LogOut, Menu, Pencil, X } from 'lucide-react'
import { HiOutlineUser } from 'react-icons/hi2'
import { useEffect, useState } from 'react'
import { auth } from '@/lib/firebase'
import { onAuthStateChanged, signOut, User } from 'firebase/auth'
import { SiteFooter } from '@/components/SiteFooter'
import { cn } from '@/lib/utils'

type NavChild = { label: string; href: string }
type NavItem = { label: string; href?: string; children?: NavChild[] }

const navItems: NavItem[] = [
  { label: 'About', href: '/about' },
  {
    label: 'Products',
    children: [
      { label: 'VisualCNS', href: 'https://visualcns.com' },
      { label: 'Pasive', href: 'https://pasive.cc' },
    ],
  },
  { label: 'Causes', href: '#' },
  { label: 'Blog', href: '/blog' },
  { label: 'Speaking', href: '/blog/category/speaking' },
  { label: 'FAQs', href: '#' },
  { label: 'Media', href: '/media' },
  { label: 'Contact', href: '/contact' },
]

const headerLinkStyles =
  'inline-flex items-center gap-1 rounded-full px-4 py-2 text-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

const activeHeaderLinkStyles = 'bg-muted font-medium'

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
    if (href === '/') return pathname === '/'
    if (href === '/blog') return pathname === '/blog' || (pathname.startsWith('/blog/') && !pathname.startsWith('/blog/category/'))
    return pathname.startsWith(href)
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
          className="overflow-hidden h-8 w-8 rounded border border-border text-foreground hover:bg-muted hover:text-foreground"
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
      <header className="sticky top-0 z-50 border-b border-border bg-background text-foreground">
        <nav aria-label="Primary" className="mx-auto flex h-20 max-w-7xl items-center gap-6 px-4 md:px-8">
          <Link
            href="/"
            aria-label="Jide Pinheiro home"
            className="block shrink-0 w-fit rounded-sm transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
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

          <div className="ml-auto flex items-center gap-2">
            <ul className="hidden items-center gap-1 rounded-full border border-border bg-card p-1 text-base shadow-sm md:flex">
              {navItems.map((item) => {
                const isActive = isNavItemActive(item)

                if (item.children) {
                  return (
                    <li key={item.label}>
                      <DropdownMenu>
                        <DropdownMenuTrigger className={cn(headerLinkStyles, isActive && activeHeaderLinkStyles)}>
                          {item.label}
                          <ChevronDown aria-hidden="true" className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-44 text-sm">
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
                      className={cn(headerLinkStyles, isActive && activeHeaderLinkStyles)}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>

            {userMenu}

            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 text-foreground hover:bg-muted hover:text-foreground md:hidden"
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
          <nav id="mobile-navigation" aria-label="Mobile" className="border-t border-border md:hidden">
            <ul className="mx-auto max-w-7xl px-4 text-base">
              {navItems.map((item) => {
                const isActive = isNavItemActive(item)

                if (item.children) {
                  return (
                    <li key={item.label} className="border-b border-border py-2">
                      <p className="py-2 text-foreground">{item.label}</p>
                      <ul className="pl-4">
                        {item.children.map((child) => (
                          <li key={child.label}>
                            <Link href={child.href} onClick={closeMobileMenu} className="block py-2 hover:text-primary">
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  )
                }

                return (
                  <li key={item.label} className="border-b border-border">
                    <Link
                      href={item.href ?? '#'}
                      onClick={closeMobileMenu}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn('block py-4 hover:text-primary', isActive && 'text-primary')}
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
        <SiteFooter />
      </div>

      <Toaster />
    </div>
  )
}
