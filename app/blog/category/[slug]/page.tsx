import { notFound } from 'next/navigation'
import { BlogCategoryView } from '@/components/BlogCategoryView'
import { getBlogCategory } from '@/lib/blog-categories'

export default function BlogCategoryPage({ params }: { params: { slug: string } }) {
  if (!getBlogCategory(params.slug)) notFound()
  return <BlogCategoryView slug={params.slug} />
}
