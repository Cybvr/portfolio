import { notFound } from 'next/navigation'
import { BlogPostView } from '@/components/BlogPostView'
import { getBlogCategory } from '@/lib/blog-categories'

export default async function CategoryBlogPostPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>
}) {
  const { slug, id } = await params
  if (!getBlogCategory(slug)) notFound()
  return <BlogPostView id={id} categorySlug={slug} />
}
