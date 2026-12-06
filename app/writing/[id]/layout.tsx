import type { Metadata } from 'next'
import { generateBlogPostMetadata } from '@/lib/blog-metadata'

type BlogLayoutProps = {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: BlogLayoutProps): Promise<Metadata> {
  const { id } = await params
  return generateBlogPostMetadata(id)
}

export default function BlogPostLayout({ children }: BlogLayoutProps) {
  return children
}
