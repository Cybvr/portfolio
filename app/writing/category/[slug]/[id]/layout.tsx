import type { Metadata } from 'next'
import { generateBlogPostMetadata } from '@/lib/blog-metadata'

type CategoryBlogPostLayoutProps = {
  children: React.ReactNode
  params: Promise<{ slug: string; id: string }>
}

export async function generateMetadata({ params }: CategoryBlogPostLayoutProps): Promise<Metadata> {
  const { id } = await params
  return generateBlogPostMetadata(id)
}

export default function CategoryBlogPostLayout({ children }: CategoryBlogPostLayoutProps) {
  return children
}
