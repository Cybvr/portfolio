'use client'

import { useEffect, useState } from 'react'
import { fetchBlogPosts } from '@/lib/blog'
import { toCategorySlug } from '@/lib/blog-categories'
import { PostList, type PostListItem } from '@/components/PostList'
import { PageHero } from '@/components/PageHero'

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function WritingPage() {
  const [items, setItems] = useState<PostListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBlogPosts()
      .then((posts) => {
        setItems(
          posts
            .filter((post) => post.status !== 'draft' && toCategorySlug(post.category) === 'writing')
            .map((post) => ({
              id: post.id,
              href: `/writing/${post.id}`,
              title: post.title,
              meta: post.category,
              date: formatDate(post.date),
              excerpt: post.excerpt,
              thumbnail: post.coverImage || post.thumbnail,
            }))
        )
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="w-full bg-background text-foreground">
      <PageHero src="/images/heroes/writing.jpg" />
      <div className="max-w-3xl mx-auto px-4 pt-8 pb-12 sm:px-8 md:px-12 md:pt-12 md:pb-20">
        <h1 className="text-3xl leading-tight sm:text-4xl">Writing</h1>
        <div className="mt-8">
          <PostList items={items} loading={loading} loadingLabel="Loading posts…" emptyLabel="No posts yet." variant="cards" />
        </div>
      </div>
    </div>
  )
}
