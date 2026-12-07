import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About',
  description: 'Jide Pinheiro is a Nigerian entrepreneur and investor, CEO and founder of VisualCNS, growing businesses through product management, technology and communications.',
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children
}
