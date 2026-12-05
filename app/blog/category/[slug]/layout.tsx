import type { Metadata } from 'next'
import { getBlogCategory } from '@/lib/blog-categories'

type BlogCategoryLayoutProps = {
  children: React.ReactNode
  params: { slug: string }
}

export function generateMetadata({ params }: BlogCategoryLayoutProps): Metadata {
  const label = getBlogCategory(params.slug)?.label ?? 'Blog'
  return {
    title: label,
    description: `Writing filed under ${label} by Jide Pinheiro.`,
  }
}

export default function BlogCategoryLayout({ children }: BlogCategoryLayoutProps) {
  return children
}
