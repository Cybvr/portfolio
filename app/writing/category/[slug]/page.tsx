import { notFound } from 'next/navigation'
import { BlogCategoryView } from '@/components/BlogCategoryView'
import { getBlogCategory } from '@/lib/blog-categories'

export default async function BlogCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!getBlogCategory(slug)) notFound()
  return <BlogCategoryView slug={slug} />
}
