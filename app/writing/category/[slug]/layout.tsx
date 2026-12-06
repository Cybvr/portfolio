import type { Metadata } from 'next'
import { getBlogCategory } from '@/lib/blog-categories'

type BlogCategoryLayoutProps = {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: BlogCategoryLayoutProps): Promise<Metadata> {
  const { slug } = await params
  const label = getBlogCategory(slug)?.label ?? 'Writing'
  return {
    title: label,
    description: `Writing filed under ${label} by Jide Pinheiro.`,
  }
}

export default function BlogCategoryLayout({ children }: BlogCategoryLayoutProps) {
  return children
}
