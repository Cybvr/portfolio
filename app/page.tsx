'use client';

import { useEffect, useState } from 'react';
import { PostList, type PostListItem } from '@/components/PostList';
import { Sidebar } from '@/components/Sidebar';
import { fetchBlogPosts } from '@/lib/blog';

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function Page() {
  const [blogItems, setBlogItems] = useState<PostListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogPosts()
      .then((posts) => {
        setBlogItems(
          posts
            .filter((post) => post.status !== 'draft')
            .map((post) => ({
              id: post.id,
              href: `/writing/${post.id}`,
              title: post.title,
              meta: post.category,
              date: formatDate(post.date),
              thumbnail: post.coverImage || post.thumbnail,
            }))
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="w-full bg-background text-foreground">
      <section className="mx-auto max-w-6xl px-4 pt-20 pb-16 sm:px-8 md:px-12 md:pt-28 md:pb-24">
        <h1 className="max-w-4xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
          Hi, My name is Jide and a{' '}
          <span className="relative inline-block">
            <span
              aria-hidden
              className="absolute inset-x-[-0.1em] bottom-[0.08em] top-[0.5em] -z-10 -rotate-1 rounded-sm bg-[#faf09a]"
            />
            growth systems specialist
          </span>
        </h1>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 md:px-12 md:py-16">
        <div className="grid gap-8 border-t border-b border-foreground py-8 md:gap-10 md:py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.2em] text-foreground">Writing</p>
            <PostList items={blogItems} loading={loading} loadingLabel="Loading posts…" variant="grid" />
          </div>
          <Sidebar className="lg:sticky lg:top-8 lg:self-start lg:border-l lg:border-border lg:pl-10" />
        </div>
      </div>
    </div>
  );
}
