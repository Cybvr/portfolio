'use client'

import { useEffect, useState } from 'react'
import { fetchBlogPosts } from '@/lib/blog'
import { PostList, type PostListItem } from '@/components/PostList'
import { Sidebar } from '@/components/Sidebar'
import { getBlogCategory, toCategorySlug } from '@/lib/blog-categories'

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function BlogCategoryView({ slug }: { slug: string }) {
  const category = getBlogCategory(slug)
  const [items, setItems] = useState<PostListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBlogPosts()
      .then((posts) => {
        setItems(
          posts
            .filter((post) => post.status !== 'draft' && toCategorySlug(post.category) === slug)
            .map((post) => ({
              id: post.id,
              href: `/blog/category/${slug}/${post.id}`,
              title: post.title,
              meta: `${formatDate(post.date)} · ${post.readTime}`,
              thumbnail: post.coverImage || post.thumbnail,
            }))
        )
      })
      .finally(() => setLoading(false))
  }, [slug])

  const label = category?.label ?? 'Blog'

  return (
    <div className="w-full bg-background text-foreground">
      <div className="max-w-6xl mx-auto px-4 py-10 sm:px-8 md:px-12 md:py-16">
        <div className="grid gap-8 border-t border-b border-foreground py-8 md:gap-10 md:py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.2em] text-foreground">{label}</p>
            <PostList items={items} loading={loading} loadingLabel="Loading posts…" emptyLabel={`No ${label} posts yet.`} />
          </div>
          <Sidebar className="lg:sticky lg:top-8 lg:self-start lg:border-l lg:border-border lg:pl-10" />
        </div>
      </div>
    </div>
  )
}
