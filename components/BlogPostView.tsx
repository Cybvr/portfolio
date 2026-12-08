'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import Link from 'next/link'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { ArrowLeft, ArrowRight, Check, Loader2, Pencil, Trash2, Upload } from 'lucide-react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage'
import { auth, db, storage } from '@/lib/firebase'
import { fetchBlogPost, fetchBlogPosts, getAdjacentPosts } from '@/lib/blog'
import type { BlogPost } from '@/types/blog'
import { blogContentToHtml } from '@/lib/blog-content'
import { getBlogCategory, toCategorySlug } from '@/lib/blog-categories'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

// The editor is only reachable by a signed-in author, so keep Tiptap out of the
// bundle every reader downloads.
const RichTextEditor = dynamic(() => import('@/components/admin/RichTextEditor'), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-dashed border-border">
      <span className="text-[10px] uppercase tracking-[0.2em] text-foreground/60">Loading editor…</span>
    </div>
  ),
})

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

type BlogPostViewProps = {
  id: string
  categorySlug?: string
}

/** The subset of a post that can be changed on the page itself. */
type PostDraft = {
  title: string
  excerpt: string
  content: string
  category: string
  author: string
  readTime: string
  date: string
  status: NonNullable<BlogPost['status']>
  coverImage: string
}

const draftKeys: (keyof PostDraft)[] = [
  'title',
  'excerpt',
  'content',
  'category',
  'author',
  'readTime',
  'date',
  'status',
  'coverImage',
]

function postToDraft(post: BlogPost): PostDraft {
  return {
    title: post.title ?? '',
    excerpt: post.excerpt ?? '',
    content: blogContentToHtml(post.content),
    category: post.category ?? '',
    author: post.author ?? '',
    readTime: post.readTime ?? '',
    date: post.date ?? '',
    status: post.status ?? 'published',
    coverImage: post.coverImage ?? '',
  }
}

const inlineFieldStyles =
  'w-full rounded-lg border border-dashed border-border bg-background px-3 py-2 text-base leading-8 text-foreground outline-none transition-colors placeholder:text-foreground/40 focus:border-solid focus:border-foreground/50 focus:ring-1 focus:ring-ring'

const toolbarButtonStyles =
  'inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-foreground transition-colors hover:bg-muted disabled:opacity-50'

type AutoTextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> & {
  value: string
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void
}

/** A textarea that grows to fit its content, so long titles never scroll. */
function AutoTextarea({ value, className, onChange, ...rest }: AutoTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${element.scrollHeight}px`
  }, [value])

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={onChange}
      className={cn('w-full resize-none', className)}
      {...rest}
    />
  )
}

type FieldRowProps = {
  index: number
  label: string
  htmlFor?: string
  children: ReactNode
}

function FieldRow({ index, label, htmlFor, children }: FieldRowProps) {
  return (
    <div className="grid gap-3 border-b border-border py-4 md:grid-cols-[56px_minmax(0,1fr)] md:gap-6">
      <span className="text-sm text-foreground">{`0${index}`}</span>
      <div className="space-y-2">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="block text-sm uppercase tracking-[0.15em] text-foreground">
            {label}
          </label>
        ) : (
          <p className="text-sm uppercase tracking-[0.15em] text-foreground">{label}</p>
        )}
        {children}
      </div>
    </div>
  )
}

export function BlogPostView({ id, categorySlug }: BlogPostViewProps) {
  const category = categorySlug ? getBlogCategory(categorySlug) : undefined
  const backHref = category ? `/writing/category/${category.slug}` : '/writing'
  const backLabel = category ? `Back to ${category.label}` : 'Back'

  const { toast } = useToast()

  const [post, setPost] = useState<BlogPost | null>(null)
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [sanitizedContent, setSanitizedContent] = useState('')
  const [loading, setLoading] = useState(true)

  const [canEdit, setCanEdit] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<PostDraft | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const coverInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    Promise.all([fetchBlogPost(id), fetchBlogPosts()])
      .then(([found, all]) => {
        setPost(found)
        setPosts(
          all.filter(
            (candidate) =>
              candidate.status !== 'draft' &&
              (!categorySlug || toCategorySlug(candidate.category) === categorySlug)
          )
        )
      })
      .finally(() => setLoading(false))
  }, [id, categorySlug])

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCanEdit(Boolean(user))
      if (!user) {
        setEditing(false)
        setDraft(null)
      }
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (!post) {
      setSanitizedContent('')
      return
    }

    let active = true
    import('isomorphic-dompurify').then(({ default: DOMPurify }) => {
      if (active) setSanitizedContent(DOMPurify.sanitize(blogContentToHtml(post.content)))
    })

    return () => {
      active = false
    }
  }, [post])

  const startEditing = useCallback(() => {
    if (!post || !canEdit) return
    setDraft(postToDraft(post))
    setEditing(true)
  }, [post, canEdit])

  const cancelEditing = useCallback(() => {
    setEditing(false)
    setDraft(null)
  }, [])

  const updateDraft = (patch: Partial<PostDraft>) =>
    setDraft((current) => (current ? { ...current, ...patch } : current))

  const save = useCallback(async () => {
    if (!post || !draft || saving) return

    const title = draft.title.trim()
    if (!title) {
      toast({ title: 'A title is required', variant: 'destructive' })
      return
    }

    setSaving(true)
    try {
      const updated: BlogPost = {
        ...post,
        ...draft,
        title,
        excerpt: draft.excerpt.trim(),
        category: draft.category.trim(),
        author: draft.author.trim(),
        readTime: draft.readTime.trim(),
        dateCreated: post.dateCreated ?? new Date().toISOString(),
        dateUpdated: new Date().toISOString(),
      }

      await setDoc(doc(db, 'jpblog', post.id), updated)
      setPost(updated)
      // Keep the previous/next labels in step without refetching the collection.
      setPosts((current) => current.map((item) => (item.id === updated.id ? updated : item)))
      setDraft(null)
      setEditing(false)
      toast({ title: 'Saved', description: 'The page now reads this way for everyone.' })
    } catch (error) {
      console.error('Inline save failed:', error)
      toast({
        title: 'Could not save',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }, [post, draft, saving, toast])

  useEffect(() => {
    if (!editing) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        cancelEditing()
        return
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        void save()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [editing, cancelEditing, save])

  const dirty = useMemo(() => {
    if (!post || !draft) return false
    const base = postToDraft(post)
    return draftKeys.some((key) => base[key] !== draft[key])
  }, [post, draft])

  // Guard against a reload or tab close throwing away in-place edits.
  useEffect(() => {
    if (!editing || !dirty) return

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [editing, dirty])

  const handleCoverUpload = async (file?: File) => {
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Unsupported file',
        description: 'Please choose an image file.',
        variant: 'destructive',
      })
      return
    }

    setUploadingCover(true)
    try {
      const snapshot = await uploadBytes(storageRef(storage, `blog/${Date.now()}_${file.name}`), file)
      const url = await getDownloadURL(snapshot.ref)
      setDraft((current) => (current ? { ...current, coverImage: url } : current))
      toast({ title: 'Cover uploaded', description: 'Save to keep the change.' })
    } catch (error) {
      console.error('Cover upload failed:', error)
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setUploadingCover(false)
    }
  }

  if (loading) return null

  if (!post) {
    return (
      <div className="w-full bg-background text-foreground">
        <div className="max-w-3xl mx-auto px-4 py-20 sm:px-8 md:px-12">
          <p className="text-sm uppercase tracking-[0.2em] text-foreground">Post not found</p>
          <Link href={backHref} className="mt-4 inline-flex items-center gap-2 text-sm uppercase tracking-[0.15em] text-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-4 h-4" />
            {backLabel}
          </Link>
        </div>
      </div>
    )
  }

  const { prev, next } = getAdjacentPosts(posts, id)

  const postHref = (postId: string) =>
    category ? `/writing/category/${category.slug}/${postId}` : `/writing/${postId}`

  return (
    <div className={cn('w-full bg-background text-foreground', editing && 'pb-28')}>
      <div className="max-w-3xl mx-auto px-4 py-10 sm:px-8 md:px-12 md:py-16">
        <div className="grid gap-10 md:gap-10">
          <div className="flex flex-col">
            <section className="grid gap-6 border-t border-foreground py-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Link href={backHref} className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.15em] text-foreground hover:text-primary transition-colors">
                  <ArrowLeft className="w-4 h-4" />
                  {backLabel}
                </Link>
                {editing && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-border px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-foreground/70">
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    Editing in place
                  </span>
                )}
              </div>

              {editing && draft ? (
                <div className="space-y-3">
                  <div className="relative w-full aspect-[16/8] overflow-hidden border border-border bg-muted sm:aspect-[16/6]">
                    {draft.coverImage ? (
                      <Image
                        src={draft.coverImage}
                        alt={draft.title || 'Cover'}
                        fill
                        sizes="(max-width: 768px) 100vw, 768px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-[10px] uppercase tracking-[0.2em] text-foreground/60">
                          No cover image
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      disabled={uploadingCover}
                      className={toolbarButtonStyles}
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      {uploadingCover ? 'Uploading…' : draft.coverImage ? 'Replace cover' : 'Add cover'}
                    </button>
                    {draft.coverImage && (
                      <button
                        type="button"
                        onClick={() => updateDraft({ coverImage: '' })}
                        className={toolbarButtonStyles}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    )}
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => {
                        void handleCoverUpload(event.target.files?.[0])
                        event.target.value = ''
                      }}
                    />
                  </div>
                </div>
              ) : (
                post.coverImage && (
                  <div className="relative w-full aspect-[16/8] overflow-hidden border border-border sm:aspect-[16/6]">
                    <Image
                      src={post.coverImage}
                      alt={post.title}
                      fill
                      priority
                      sizes="(max-width: 768px) 100vw, 768px"
                      className="object-cover"
                    />
                  </div>
                )
              )}

              <div className="space-y-3">
                {editing && draft ? (
                  <>
                    <AutoTextarea
                      autoFocus
                      aria-label="Post title"
                      value={draft.title}
                      onChange={(event) => updateDraft({ title: event.target.value })}
                      className="font-heading rounded-sm border-l-2 border-dashed border-primary/50 bg-muted/20 py-1 pl-3 text-2xl font-bold leading-tight text-foreground outline-none sm:text-3xl md:text-4xl"
                    />
                    <AutoTextarea
                      aria-label="Post excerpt"
                      value={draft.excerpt}
                      onChange={(event) => updateDraft({ excerpt: event.target.value })}
                      className="rounded-sm border-l-2 border-dashed border-border bg-muted/20 py-1 pl-3 text-lg text-foreground outline-none sm:text-xl"
                    />
                  </>
                ) : (
                  <>
                    <h1 className="text-2xl leading-tight sm:text-3xl md:text-4xl">{post.title}</h1>
                    <p className="text-lg text-foreground sm:text-xl">{post.excerpt}</p>
                  </>
                )}
              </div>
            </section>

            <section className="border-t border-border py-6">
              <div className="space-y-8">
                <div className="space-y-6">
                  {editing && draft ? (
                    <RichTextEditor
                      value={draft.content}
                      onChange={(html) => updateDraft({ content: html })}
                      className="rounded-xl bg-background"
                      editorClassName="min-h-[320px] px-4 py-3 text-base leading-8 text-foreground outline-none sm:text-lg"
                    />
                  ) : (
                    <div
                      className="content-body text-base text-foreground sm:text-lg"
                      dangerouslySetInnerHTML={{ __html: sanitizedContent }}
                    />
                  )}
                  {editing && (
                    <p className="text-[10px] uppercase tracking-[0.2em] text-foreground/60">
                      Body supports headings, bold and italic, lists and quotes. ⌘/Ctrl + S saves, Esc discards.
                    </p>
                  )}
                </div>

                <div className="border-t border-border">
                  <FieldRow index={1} label="Category" htmlFor={editing ? 'inline-category' : undefined}>
                    {editing && draft ? (
                      <input
                        id="inline-category"
                        value={draft.category}
                        onChange={(event) => updateDraft({ category: event.target.value })}
                        placeholder="Writing"
                        className={inlineFieldStyles}
                      />
                    ) : (
                      <p className="text-base leading-8 text-foreground">{post.category}</p>
                    )}
                  </FieldRow>

                  <FieldRow index={2} label="Author" htmlFor={editing ? 'inline-author' : undefined}>
                    {editing && draft ? (
                      <input
                        id="inline-author"
                        value={draft.author}
                        onChange={(event) => updateDraft({ author: event.target.value })}
                        placeholder="Jide Pinheiro"
                        className={inlineFieldStyles}
                      />
                    ) : (
                      <p className="text-base leading-8 text-foreground">{post.author}</p>
                    )}
                  </FieldRow>

                  <FieldRow index={3} label="Published" htmlFor={editing ? 'inline-date' : undefined}>
                    {editing && draft ? (
                      <input
                        id="inline-date"
                        type="date"
                        value={draft.date}
                        onChange={(event) => updateDraft({ date: event.target.value })}
                        className={inlineFieldStyles}
                      />
                    ) : (
                      <p className="text-base leading-8 text-foreground">{formatDate(post.date)}</p>
                    )}
                  </FieldRow>

                  <FieldRow index={4} label="Length" htmlFor={editing ? 'inline-read-time' : undefined}>
                    {editing && draft ? (
                      <input
                        id="inline-read-time"
                        value={draft.readTime}
                        onChange={(event) => updateDraft({ readTime: event.target.value })}
                        placeholder="5 min read"
                        className={inlineFieldStyles}
                      />
                    ) : (
                      <p className="text-base leading-8 text-foreground">{post.readTime}</p>
                    )}
                  </FieldRow>

                  {editing && draft && (
                    <FieldRow index={5} label="Status" htmlFor="inline-status">
                      <select
                        id="inline-status"
                        value={draft.status}
                        onChange={(event) =>
                          updateDraft({ status: event.target.value as PostDraft['status'] })
                        }
                        className={inlineFieldStyles}
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </FieldRow>
                  )}
                </div>
              </div>
            </section>

            {(prev || next) && (
              <section className="grid gap-8 border-t border-b border-foreground py-8 md:gap-10 md:py-10">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-foreground">Navigation</p>
                </div>
                <div className="border-t border-border">
                  {prev && (
                    <Link href={postHref(prev.id)} className="grid gap-3 border-b border-border py-5 transition-colors hover:text-primary md:grid-cols-[56px_minmax(0,1fr)_auto] md:gap-6">
                      <span className="text-sm text-foreground">01</span>
                      <div>
                        <p className="text-sm uppercase tracking-[0.15em] text-foreground">Previous</p>
                        <p className="text-2xl text-foreground">{prev.title}</p>
                      </div>
                      <ArrowLeft className="w-5 h-5 text-foreground" />
                    </Link>
                  )}
                  {next && (
                    <Link href={postHref(next.id)} className="grid gap-3 py-5 transition-colors hover:text-primary md:grid-cols-[56px_minmax(0,1fr)_auto] md:gap-6">
                      <span className="text-sm text-foreground">02</span>
                      <div>
                        <p className="text-sm uppercase tracking-[0.15em] text-foreground">Next</p>
                        <p className="text-2xl text-foreground">{next.title}</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-foreground" />
                    </Link>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {canEdit && !editing && (
        <button
          type="button"
          onClick={startEditing}
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-3 text-[10px] uppercase tracking-[0.2em] text-foreground shadow-lg transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Edit this post
        </button>
      )}

      {editing && draft && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-foreground/20 bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={cn('h-2 w-2 rounded-full', dirty ? 'bg-primary' : 'bg-border')}
              />
              <p className="text-[10px] uppercase tracking-[0.2em] text-foreground">
                {dirty ? 'Unsaved changes' : 'No changes yet'}
                <span className="ml-2 normal-case tracking-normal text-foreground/50">/writing/{post.id}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/admin/blog/${post.id}`}
                className="mr-2 hidden text-[10px] uppercase tracking-[0.2em] text-foreground/70 underline-offset-4 hover:underline sm:inline"
              >
                Full editor
              </Link>
              <button type="button" onClick={cancelEditing} disabled={saving} className={toolbarButtonStyles}>
                Discard
              </button>
              <button
                type="button"
                onClick={() => void save()}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-[10px] uppercase tracking-[0.2em] text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
