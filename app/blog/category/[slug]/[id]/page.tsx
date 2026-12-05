import { notFound } from 'next/navigation'
import { BlogPostView } from '@/components/BlogPostView'
import { getBlogCategory } from '@/lib/blog-categories'

export default function CategoryBlogPostPage({ params }: { params: { slug: string; id: string } }) {
  if (!getBlogCategory(params.slug)) notFound()
  return <BlogPostView id={params.id} categorySlug={params.slug} />
}
