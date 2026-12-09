'use client'

import { use, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, Pencil, Check, X, Upload, Plus, Trash2, Star } from 'lucide-react'
import { collection, getDocs, doc, setDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { auth, db, storage } from '@/lib/firebase'
import Image from "next/image"
import Link from "next/link"
import { notFound } from 'next/navigation'
import { useToast } from '@/hooks/use-toast'
import type { PortfolioProject } from '@/types/portfolio'

/** Auto-growing textarea that inherits the surrounding text styles. */
function EditableText({
  value,
  onChange,
  className = '',
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  className?: string
  placeholder?: string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const el = ref.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }
  }, [value])
  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`${className} block w-full resize-none rounded-md bg-primary/5 px-2 py-1 outline-none ring-1 ring-primary/30 transition focus:bg-primary/10 focus:ring-primary`}
    />
  )
}

const NARRATIVE_FIELDS = [
  { key: 'challenges', label: 'Challenges' },
  { key: 'solutions', label: 'Solutions' },
  { key: 'insight', label: 'Insight' },
  { key: 'strategy', label: 'Strategy' },
  { key: 'outcomes', label: 'Outcomes' },
] as const

export default function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const { toast } = useToast()
  const [project, setProject] = useState<PortfolioProject | null>(null)
  const [draft, setDraft] = useState<PortfolioProject | null>(null)
  const [nextProject, setNextProject] = useState<PortfolioProject | null>(null)
  const [prevProject, setPrevProject] = useState<PortfolioProject | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState<string | null>(null)
  const featuredInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => setIsAdmin(!!user))
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    async function fetchProjectData() {
      try {
        const querySnapshot = await getDocs(collection(db, 'jpportfolio'));
        const allProjects = querySnapshot.docs.map((doc) => ({
          ...doc.data(),
        })) as PortfolioProject[];

        const foundProject = allProjects.find((p) => p.id === slug);

        if (!foundProject) {
          notFound();
          return;
        }

        const currentIndex = allProjects.findIndex((p) => p.id === slug);
        setProject(foundProject);
        setNextProject(allProjects[(currentIndex + 1) % allProjects.length]);
        setPrevProject(allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length]);
      } catch (error) {
        console.error("Error fetching project data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProjectData();
  }, [slug])

  if (loading || !project) return null

  // The record currently on screen: the editable draft while editing, else the saved project.
  const view = (editing && draft ? draft : project) as PortfolioProject

  const update = (patch: Partial<PortfolioProject>) =>
    setDraft((d) => (d ? { ...d, ...patch } : d))

  const startEditing = () => {
    setDraft(JSON.parse(JSON.stringify(project)))
    setEditing(true)
  }

  const cancelEditing = () => {
    setEditing(false)
    setDraft(null)
  }

  const handleSave = async () => {
    if (!draft) return
    if (!auth.currentUser) {
      toast({ title: 'You must be signed in to save.', variant: 'destructive' })
      return
    }
    setSaving(true)
    try {
      const dataToSave = { ...draft, dateUpdated: new Date().toISOString() }
      await setDoc(doc(db, 'jpportfolio', draft.id), dataToSave)
      setProject(dataToSave)
      setEditing(false)
      setDraft(null)
      toast({ title: 'Project saved' })
    } catch (error) {
      console.error('Error saving project:', error)
      toast({ title: 'Error saving project', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const uploadImage = async (file: File): Promise<string | null> => {
    if (!auth.currentUser) {
      toast({ title: 'You must be signed in to upload images.', variant: 'destructive' })
      return null
    }
    const fileRef = storageRef(storage, `portfolio/${Date.now()}_${file.name}`)
    const snapshot = await uploadBytes(fileRef, file)
    return getDownloadURL(snapshot.ref)
  }

  const handleFeaturedUpload = async (file: File) => {
    setUploading('featured')
    try {
      const url = await uploadImage(file)
      if (url) update({ featuredImage: url })
    } catch (error) {
      console.error('Featured image upload failed:', error)
      toast({ title: 'Upload failed', variant: 'destructive' })
    } finally {
      setUploading(null)
    }
  }

  const handleGalleryUpload = async (file: File) => {
    setUploading('gallery')
    try {
      const url = await uploadImage(file)
      if (url) update({ gallery: [...(draft?.gallery || []), url] })
    } catch (error) {
      console.error('Gallery image upload failed:', error)
      toast({ title: 'Upload failed', variant: 'destructive' })
    } finally {
      setUploading(null)
    }
  }

  const handleSectionImageUpload = async (key: string, file: File) => {
    setUploading(key)
    try {
      const url = await uploadImage(file)
      if (url) update({ sectionImages: { ...(draft?.sectionImages || {}), [key]: url } })
    } catch (error) {
      console.error('Section image upload failed:', error)
      toast({ title: 'Upload failed', variant: 'destructive' })
    } finally {
      setUploading(null)
    }
  }

  const removeGalleryImage = (index: number) => {
    const next = [...(draft?.gallery || [])]
    next.splice(index, 1)
    update({ gallery: next })
  }

  const detailRows: { key: keyof PortfolioProject; label: string; value: string }[] = [
    { key: 'industry', label: 'Industry', value: view.industry },
    { key: 'client', label: 'Client', value: view.client },
    { key: 'tags', label: 'Tags', value: (view.tags || []).join(', ') },
    { key: 'technologies', label: 'Technology', value: (view.technologies || []).join(', ') },
  ]

  const narrativeRows = NARRATIVE_FIELDS
    .map((f) => ({ ...f, value: (view[f.key] as string) || '' }))
    .filter((item) => editing || item.value)

  const narrativeImages = [
    ...(view.gallery || []),
    ...(view.imageSet1 || []),
    ...(view.imageSet2 || []),
    ...(view.imageSet3 || []),
  ]

  const sectionImages = view.sectionImages || {}

  return (
    <div className="w-full bg-background text-foreground">
      <div className="relative -mt-20 h-[55vh] min-h-[320px] w-full overflow-hidden bg-muted">
        {view.featuredImage && (
          <Image
            src={view.featuredImage}
            alt={view.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        )}
        {editing && (
          <>
            <button
              type="button"
              onClick={() => featuredInputRef.current?.click()}
              disabled={uploading === 'featured'}
              className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-2 rounded-xl bg-background/90 px-4 py-2 text-sm font-medium shadow-lg backdrop-blur transition hover:bg-background disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {uploading === 'featured' ? 'Uploading…' : 'Replace image'}
            </button>
            <input
              type="file"
              accept="image/*"
              ref={featuredInputRef}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFeaturedUpload(file)
                e.target.value = ''
              }}
            />
          </>
        )}
      </div>
      <div className="mx-auto max-w-[1000px] px-4 pb-10 pt-5 sm:px-8 md:px-12 md:pb-16 md:pt-8">
        <section className="pb-4">
          <Link href="/portfolio" className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.15em] text-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        </section>

        <section className="grid gap-8 pb-8 md:grid-cols-[minmax(0,1fr)_300px] md:gap-12 md:pb-10">
          <div className="space-y-6">
            <div className="space-y-2">
              {editing ? (
                <EditableText
                  value={view.title}
                  onChange={(v) => update({ title: v })}
                  placeholder="Project title"
                  className="max-w-4xl text-3xl leading-tight sm:text-4xl md:text-5xl"
                />
              ) : (
                <h1 className="max-w-4xl text-3xl leading-tight sm:text-4xl md:text-5xl">{view.title}</h1>
              )}
              {editing ? (
                <EditableText
                  value={view.description}
                  onChange={(v) => update({ description: v })}
                  placeholder="Short description"
                  className="max-w-2xl font-bold text-lg leading-7 text-foreground sm:text-xl"
                />
              ) : (
                <p className="max-w-2xl font-bold text-lg leading-7 text-foreground sm:text-xl">{view.description}</p>
              )}
            </div>
            {editing ? (
              <EditableText
                value={view.content || ''}
                onChange={(v) => update({ content: v })}
                placeholder="Main overview content…"
                className="content-body max-w-3xl text-base leading-8 text-foreground"
              />
            ) : (
              view.content && (
                <p className="content-body max-w-3xl text-base leading-8 text-foreground">{view.content}</p>
              )
            )}
          </div>
          <div className="text-sm leading-6">
            {detailRows.map((item) => (
              <div key={item.label} className="flex flex-wrap gap-x-1.5 py-0.5">
                <span className="uppercase tracking-[0.15em] text-foreground">{item.label}:</span>
                {editing ? (
                  <input
                    value={item.value}
                    onChange={(e) => {
                      const v = e.target.value
                      if (item.key === 'tags' || item.key === 'technologies') {
                        update({ [item.key]: v.split(',').map((t) => t.trim()).filter(Boolean) } as Partial<PortfolioProject>)
                      } else {
                        update({ [item.key]: v } as Partial<PortfolioProject>)
                      }
                    }}
                    className="min-w-0 flex-1 rounded-md bg-primary/5 px-2 py-0.5 text-foreground outline-none ring-1 ring-primary/30 focus:bg-primary/10 focus:ring-primary"
                  />
                ) : (
                  <span className="text-foreground">{item.value}</span>
                )}
              </div>
            ))}
            {(view.url || view.liveUrl) && !editing && (
              <a
                href={view.url || view.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 pt-2 text-sm uppercase tracking-[0.15em] text-foreground hover:text-foreground transition-colors"
              >
                Visit Site
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </section>

        {narrativeRows.length > 0 && (
          <section className="grid gap-8 py-8 md:gap-10 md:py-10">
            {narrativeRows.map((item, index) => {
              const image = sectionImages[item.key] || narrativeImages[index]
              const textFirst = index % 2 === 0

              return (
                <div key={item.label} className="grid gap-6 md:grid-cols-2 md:items-start md:gap-12">
                  <div className={textFirst ? undefined : 'md:col-start-2'}>
                    <p className="text-sm uppercase tracking-[0.15em] text-foreground">{item.label}</p>
                    {editing ? (
                      <div className="mt-3 max-w-xl">
                        <EditableText
                          value={item.value}
                          onChange={(v) => update({ [item.key]: v } as Partial<PortfolioProject>)}
                          placeholder={`${item.label}…`}
                          className="text-base leading-8 text-foreground"
                        />
                      </div>
                    ) : (
                      <p className="mt-3 max-w-xl text-base leading-8 text-foreground">{item.value}</p>
                    )}
                  </div>
                  {image ? (
                    <div
                      className={`relative aspect-[4/3] overflow-hidden bg-muted ${
                        textFirst ? '' : 'md:col-start-1 md:row-start-1'
                      }`}
                    >
                      <Image
                        src={image}
                        alt={item.label}
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                      />
                      {editing && (
                        <div className="absolute inset-x-2 bottom-2 flex justify-end gap-2">
                          <label className="cursor-pointer bg-background/90 px-3 py-1.5 text-xs uppercase tracking-[0.12em] text-foreground shadow transition hover:bg-background">
                            Replace
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0]
                                if (file) handleSectionImageUpload(item.key, file)
                                e.target.value = ''
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              update({ sectionImages: { ...sectionImages, [item.key]: '' } })
                            }
                            className="bg-background/90 px-3 py-1.5 text-xs uppercase tracking-[0.12em] text-destructive shadow transition hover:bg-background"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  ) : editing ? (
                    <label
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault()
                        const file = e.dataTransfer.files?.[0]
                        if (file) handleSectionImageUpload(item.key, file)
                      }}
                      className={`flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-border bg-muted/40 text-sm text-foreground/60 transition hover:bg-muted ${
                        textFirst ? '' : 'md:col-start-1 md:row-start-1'
                      }`}
                    >
                      <Upload className="h-5 w-5" />
                      {uploading === item.key ? 'Uploading…' : 'Drop an image or click to upload'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleSectionImageUpload(item.key, file)
                          e.target.value = ''
                        }}
                      />
                    </label>
                  ) : null}
                </div>
              )
            })}
          </section>
        )}

        {((view.gallery && view.gallery.length > 0) || editing) && (
          <section className="grid gap-8 py-8 md:gap-10 md:py-10">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-foreground">Gallery</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(view.gallery || []).map((img, i) => (
                <div key={i} className="relative aspect-[4/3] overflow-hidden border border-border">
                  <Image src={img} alt={`Gallery ${i + 1}`} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
                  {editing && (
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(i)}
                      className="absolute right-2 top-2 rounded-full bg-background/90 p-2 shadow transition hover:bg-background"
                      aria-label="Remove image"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                  )}
                </div>
              ))}
              {editing && (
                <>
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    disabled={uploading === 'gallery'}
                    className="flex aspect-[4/3] flex-col items-center justify-center gap-2 border-2 border-dashed border-border text-foreground transition hover:border-primary disabled:opacity-50"
                  >
                    <Plus className="h-6 w-6" />
                    <span className="text-xs uppercase tracking-widest">
                      {uploading === 'gallery' ? 'Uploading…' : 'Add image'}
                    </span>
                  </button>
                  <input
                    type="file"
                    accept="image/*"
                    ref={galleryInputRef}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleGalleryUpload(file)
                      e.target.value = ''
                    }}
                  />
                </>
              )}
            </div>
          </section>
        )}

        {view.imageSet1 && view.imageSet1.length > 0 && (
          <section className="grid gap-8 py-8 md:gap-10 md:py-10">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-foreground">Visuals 01</p>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {view.imageSet1.map((img, i) => (
                <div key={i} className="relative aspect-[4/3] overflow-hidden border border-border">
                  <Image src={img} alt={`Visual set 1 - ${i + 1}`} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                </div>
              ))}
            </div>
          </section>
        )}

        {view.imageSet2 && view.imageSet2.length > 0 && (
          <section className="grid gap-8 py-8 md:gap-10 md:py-10">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-foreground">Visuals 02</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {view.imageSet2.map((img, i) => (
                <div key={i} className="relative aspect-square overflow-hidden border border-border">
                  <Image src={img} alt={`Visual set 2 - ${i + 1}`} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                </div>
              ))}
            </div>
          </section>
        )}

        {view.imageSet3 && view.imageSet3.length > 0 && (
          <section className="grid gap-8 py-8 md:gap-10 md:py-10">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-foreground">Visuals 03</p>
            </div>
            <div className="grid grid-cols-1 gap-6">
              {view.imageSet3.map((img, i) => (
                <div key={i} className="relative aspect-[21/9] overflow-hidden border border-border">
                  <Image src={img} alt={`Visual set 3 - ${i + 1}`} fill sizes="100vw" className="object-cover" />
                </div>
              ))}
            </div>
          </section>
        )}

        {view.embed && !editing && (
          <section className="grid gap-8 py-8 md:gap-10 md:py-10">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-foreground">Embed</p>
            </div>
            <div className="aspect-video overflow-hidden border border-border [&_iframe]:h-full [&_iframe]:w-full">
              <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: view.embed }} />
            </div>
          </section>
        )}

        {!editing && (
          <section className="grid gap-8 py-8 md:gap-10 md:py-10">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-foreground">Navigation</p>
            </div>
            <div>
              {prevProject && (
                <Link href={`/portfolio/${prevProject.id}`} className="grid gap-3 py-5 transition-colors hover:text-primary md:grid-cols-[56px_minmax(0,1fr)_auto] md:gap-6">
                  <span className="text-sm text-foreground">01</span>
                  <div>
                    <p className="text-sm uppercase tracking-[0.15em] text-foreground">Previous</p>
                    <p className="text-2xl text-foreground">{prevProject.title}</p>
                  </div>
                  <ArrowLeft className="w-5 h-5 text-foreground" />
                </Link>
              )}
              {nextProject && (
                <Link href={`/portfolio/${nextProject.id}`} className="grid gap-3 py-5 transition-colors hover:text-primary md:grid-cols-[56px_minmax(0,1fr)_auto] md:gap-6">
                  <span className="text-sm text-foreground">02</span>
                  <div>
                    <p className="text-sm uppercase tracking-[0.15em] text-foreground">Next</p>
                    <p className="text-2xl text-foreground">{nextProject.title}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-foreground" />
                </Link>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Admin-only inline edit toolbar */}
      {isAdmin && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
          {editing ? (
            <>
              <button
                type="button"
                onClick={() => update({ featured: !view.featured })}
                disabled={saving}
                aria-pressed={!!view.featured}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium shadow-lg transition disabled:opacity-50 ${
                  view.featured
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background hover:bg-muted'
                }`}
              >
                <Star className={`h-4 w-4 ${view.featured ? 'fill-current' : ''}`} />
                {view.featured ? 'Featured' : 'Not featured'}
              </button>
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-3 text-sm font-medium shadow-lg transition hover:bg-muted disabled:opacity-50"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-lg transition hover:opacity-90 disabled:opacity-50"
              >
                <Check className="h-4 w-4" />
                {saving ? 'Saving…' : 'Save'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-lg transition hover:opacity-90"
            >
              <Pencil className="h-4 w-4" />
              Edit page
            </button>
          )}
        </div>
      )}
    </div>
  )
}
