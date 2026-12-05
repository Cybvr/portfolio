import { BlogPostView } from '@/components/BlogPostView'

export default function BlogPostPage({ params }: { params: { id: string } }) {
  return <BlogPostView id={params.id} />
}
