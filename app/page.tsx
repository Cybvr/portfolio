'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { PostList, type PostListItem } from '@/components/PostList';
import { fetchBlogPosts } from '@/lib/blog';
import { toCategorySlug } from '@/lib/blog-categories';
import type { BlogPost } from '@/types/blog';
import type { PortfolioProject } from '@/types/portfolio';

const ABOUT =
  "Hey, I'm Jide Pinheiro, a Nigerian entrepreneur and investor, and the CEO and founder of VisualCNS, a SaaS consulting company. I previously served as Chief Creative Director at BBDO West Africa and Umba Microfinance Bank. I grow businesses through product management, technology and communications, turning what a company does into products people use and stories people understand.";

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function toPostItem(post: BlogPost): PostListItem {
  return {
    id: post.id,
    href: `/writing/${post.id}`,
    title: post.title,
    meta: post.category,
    date: formatDate(post.date),
    excerpt: post.excerpt,
    thumbnail: post.coverImage || post.thumbnail,
  };
}

export default function Page() {
  const [writingItems, setWritingItems] = useState<PostListItem[]>([]);
  const [speakingItems, setSpeakingItems] = useState<PostListItem[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [workItems, setWorkItems] = useState<PostListItem[]>([]);
  const [workLoading, setWorkLoading] = useState(true);

  useEffect(() => {
    fetchBlogPosts()
      .then((posts) => {
        const published = posts.filter((post) => post.status !== 'draft');
        setWritingItems(
          published.filter((post) => toCategorySlug(post.category) !== 'speaking').slice(0, 3).map(toPostItem)
        );
        setSpeakingItems(
          published.filter((post) => toCategorySlug(post.category) === 'speaking').slice(0, 3).map(toPostItem)
        );
      })
      .finally(() => setPostsLoading(false));
  }, []);

  useEffect(() => {
    let active = true;

    getDocs(collection(db, 'jpportfolio'))
      .then((snapshot) => {
        const projects = snapshot.docs.map((doc) => ({ ...doc.data() })) as PortfolioProject[];
        if (!active) return;
        setWorkItems(
          projects.slice(0, 3).map((project) => ({
            id: project.id,
            href: `/portfolio/${project.id}`,
            title: project.title,
            meta: project.industry,
            thumbnail: project.featuredImage,
          }))
        );
      })
      .catch((error) => console.error('Error fetching projects:', error))
      .finally(() => {
        if (active) setWorkLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="w-full bg-background text-foreground">
      <section className="mx-auto max-w-6xl px-4 pt-20 pb-12 sm:px-8 md:px-12 md:pt-28">
        <div className="flex items-center gap-5 md:gap-8">
          <Image
            src="/images/jide-pinheiro-avatar.jpg"
            alt="Jide Pinheiro"
            width={859}
            height={791}
            priority
            className="h-16 w-16 shrink-0 rounded-full object-cover sm:h-20 sm:w-20 md:h-28 md:w-28"
          />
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
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-8 md:px-12">
        <div className="max-w-3xl pt-10">
          <h2 className="text-3xl leading-tight sm:text-4xl">About</h2>
          <p className="mt-4 text-lg leading-8 text-foreground">{ABOUT}</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-8 md:px-12">
        <div className="pt-10">
          <h2 className="text-3xl leading-tight sm:text-4xl">Writing</h2>
          <div className="mt-6">
            <PostList
              items={writingItems}
              loading={postsLoading}
              loadingLabel="Loading posts…"
              emptyLabel="No writing posts yet."
              variant="cards"
            />
          </div>
        </div>
      </section>

      {speakingItems.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-8 md:px-12">
          <div className="pt-10">
            <h2 className="text-3xl leading-tight sm:text-4xl">Speaking</h2>
            <div className="mt-6">
              <PostList items={speakingItems} variant="cards" />
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-8 md:px-12">
        <div className="pt-10">
          <h2 className="text-3xl leading-tight sm:text-4xl">Work</h2>
          <div className="mt-6">
            <PostList
              items={workItems}
              loading={workLoading}
              loadingLabel="Loading work…"
              emptyLabel="No projects yet."
              variant="cards"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
