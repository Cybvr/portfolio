export const blogCategories = [
  { slug: 'writing', label: 'Writing' },
  { slug: 'speaking', label: 'Speaking' },
  { slug: 'pasive', label: 'Pasive' },
] as const

export type BlogCategory = (typeof blogCategories)[number]

/** Turn a post's free-text category into the slug used in category URLs. */
export function toCategorySlug(category: string) {
  return category.trim().toLowerCase().replace(/\s+/g, '-')
}

export function getBlogCategory(slug: string): BlogCategory | undefined {
  return blogCategories.find((category) => category.slug === slug)
}
