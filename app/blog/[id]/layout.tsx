import type { Metadata } from 'next'
import { generateBlogPostMetadata } from '@/lib/blog-metadata'

type BlogLayoutProps = {
  children: React.ReactNode
  params: { id: string }
}

export function generateMetadata({ params }: BlogLayoutProps): Promise<Metadata> {
  return generateBlogPostMetadata(params.id)
}

export default function BlogPostLayout({ children }: BlogLayoutProps) {
  return children
}
