'use client'

import { useEffect, useMemo, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { PortfolioProject } from '@/types/portfolio'
import { PostList, type PostListItem } from '@/components/PostList'

export default function PortfolioPage() {
  const [projects, setProjects] = useState<PortfolioProject[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProjects() {
      try {
        const querySnapshot = await getDocs(collection(db, 'jpportfolio'));
        const projectsData = querySnapshot.docs.map((doc) => ({
          ...doc.data(),
        })) as PortfolioProject[];
        setProjects(projectsData);
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProjects();
  }, [])

  const projectItems = useMemo<PostListItem[]>(() => {
    const featured = projects.filter((project) => project.featured)
    // Until any project is marked featured, fall back to showing everything.
    const visible = featured.length > 0 ? featured : projects

    return visible.map((project) => ({
      id: project.id,
      href: `/portfolio/${project.id}`,
      title: project.title,
      meta: [project.industry, ...project.tags.slice(0, 2)].filter(Boolean).join(' · '),
      thumbnail: project.featuredImage,
    }))
  }, [projects])

  if (loading) {
    return (
      <div className="w-full bg-background text-foreground">
        <div className="mx-auto max-w-[1000px] px-4 py-12 sm:px-8 md:px-12">
          <p className="text-sm uppercase tracking-[0.2em] text-foreground">Loading portfolio</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full bg-background text-foreground">
      <div className="mx-auto max-w-[1000px] px-4 pt-4 pb-10 sm:px-8 md:px-12 md:pt-6 md:pb-16">
        <section className="grid gap-6">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-foreground">Case Studies</p>
          </div>
          <PostList items={projectItems} emptyLabel="No projects yet." variant="grid" />
        </section>
      </div>
    </div>
  )
}
