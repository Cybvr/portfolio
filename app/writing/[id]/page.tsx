import { BlogPostView } from '@/components/BlogPostView'

export default async function BlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <BlogPostView id={id} />
}
