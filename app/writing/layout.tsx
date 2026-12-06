import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Writing on brand strategy, positioning, messaging, design, and building clearer businesses.',
}

export default function WritingLayout({ children }: { children: React.ReactNode }) {
  return children
}
