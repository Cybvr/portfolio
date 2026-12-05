import type { Metadata } from 'next'
import { generateBlogPostMetadata } from '@/lib/blog-metadata'

type CategoryBlogPostLayoutProps = {
  children: React.ReactNode
  params: { slug: string; id: string }
}

export function generateMetadata({ params }: CategoryBlogPostLayoutProps): Promise<Metadata> {
  return generateBlogPostMetadata(params.id)
}

export default function CategoryBlogPostLayout({ children }: CategoryBlogPostLayoutProps) {
  return children
}
