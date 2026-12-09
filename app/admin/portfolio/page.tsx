'use client'

import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { collection, getDocs, doc, deleteDoc, updateDoc, query, orderBy } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    HiOutlinePlus,
    HiOutlinePencilSquare,
    HiOutlineTrash,
    HiOutlinePhoto,
    HiOutlineArrowTopRightOnSquare,
} from "react-icons/hi2";
import Image from "next/image";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import type { PortfolioProject } from "@/types/portfolio";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import { AdminNav } from "@/components/admin/AdminNav";

const headClassName = "px-4 font-mono text-[10px] uppercase tracking-widest text-foreground/60";

function formatDate(value?: string) {
    if (!value) return "—";

    const parsedDate = new Date(value);
    if (Number.isNaN(parsedDate.getTime())) return value;

    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export default function PortfolioManagement() {
    const router = useRouter();
    const { toast } = useToast();
    const [projects, setProjects] = useState<PortfolioProject[]>([]);
    const [loading, setLoading] = useState(true);
    const [savingFeatured, setSavingFeatured] = useState<string | null>(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (!user) {
                router.push("/admin/login");
            } else {
                fetchProjects();
            }
        });
        return () => unsubscribe();
    }, [router]);

    async function fetchProjects() {
        try {
            const q = query(collection(db, 'jpportfolio'), orderBy('dateCreated', 'desc'));
            const querySnapshot = await getDocs(q);
            const data = querySnapshot.docs.map(doc => ({ ...doc.data() })) as PortfolioProject[];
            setProjects(data);
        } catch (error) {
            console.error("Error fetching projects:", error);
        } finally {
            setLoading(false);
        }
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteDoc(doc(db, "jpportfolio", id));
            toast({ title: "Project deleted" });
            await fetchProjects();
        } catch (error) {
            toast({ title: "Error deleting project", variant: "destructive" });
            throw error;
        }
    };

    /** Toggle whether a project is shown in the featured Work row, straight from the table. */
    const toggleFeatured = async (project: PortfolioProject, featured: boolean) => {
        const previous = Boolean(project.featured);

        setSavingFeatured(project.id);
        setProjects((current) =>
            current.map((item) => (item.id === project.id ? { ...item, featured } : item))
        );

        try {
            await updateDoc(doc(db, "jpportfolio", project.id), {
                featured,
                dateUpdated: new Date().toISOString(),
            });
            toast({ title: featured ? "Project featured" : "Project unfeatured" });
        } catch (error) {
            console.error("Error updating featured:", error);
            setProjects((current) =>
                current.map((item) => (item.id === project.id ? { ...item, featured: previous } : item))
            );
            toast({ title: "Could not update featured", variant: "destructive" });
        } finally {
            setSavingFeatured(null);
        }
    };

    if (loading) return (
        <div className="h-screen flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.3em]">
            Loading Portfolio...
        </div>
    );

    return (
        <div className="min-h-screen bg-background p-4 sm:p-8 md:p-12">
            <div className="max-w-7xl mx-auto space-y-10">
                <header className="space-y-6">
                    <AdminNav />
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                        <div className="space-y-2">
                            <h1 className="text-4xl md:text-5xl font-bold font-syne tracking-tight">Portfolio</h1>
                            <p className="font-mono text-[10px] uppercase tracking-widest text-foreground/60">
                                {projects.length} {projects.length === 1 ? "project" : "projects"}
                            </p>
                        </div>

                        <Link href="/admin/portfolio/new">
                            <Button className="rounded-xl gap-2 font-medium h-12 px-6 shadow-lg shadow-black/5">
                                <HiOutlinePlus className="w-5 h-5" />
                                Add Project
                            </Button>
                        </Link>
                    </div>
                </header>

                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className={`${headClassName} w-[104px]`}>Cover</TableHead>
                                <TableHead className={headClassName}>Project</TableHead>
                                <TableHead className={`${headClassName} hidden md:table-cell`}>Industry</TableHead>
                                <TableHead className={`${headClassName} hidden sm:table-cell`}>Status</TableHead>
                                <TableHead className={`${headClassName} hidden lg:table-cell`}>Added</TableHead>
                                <TableHead className={`${headClassName} text-center`}>Featured</TableHead>
                                <TableHead className={`${headClassName} text-right`}>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projects.map((project) => {
                                const externalUrl = project.liveUrl || project.url;

                                return (
                                    <TableRow key={project.id} className="hover:bg-muted/40">
                                        <TableCell className="px-4 py-3">
                                            <div className="relative h-12 w-20 overflow-hidden rounded-sm border border-border bg-secondary">
                                                {project.featuredImage ? (
                                                    <Image
                                                        src={project.featuredImage}
                                                        alt=""
                                                        fill
                                                        sizes="80px"
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center">
                                                        <HiOutlinePhoto className="h-4 w-4 text-foreground/50" aria-hidden="true" />
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-4 py-3">
                                            <Link
                                                href={`/admin/portfolio/${encodeURIComponent(project.id)}`}
                                                className="block space-y-1 transition-colors hover:text-primary"
                                            >
                                                <span className="block font-syne text-base font-bold leading-tight">
                                                    {project.title}
                                                </span>
                                                <span className="block font-mono text-[9px] uppercase tracking-widest text-foreground/50">
                                                    {project.id}
                                                </span>
                                            </Link>
                                        </TableCell>
                                        <TableCell className="hidden px-4 py-3 text-sm text-foreground md:table-cell">
                                            {project.industry || "—"}
                                        </TableCell>
                                        <TableCell className="hidden px-4 py-3 sm:table-cell">
                                            <Badge
                                                variant={project.status === "draft" ? "outline" : "secondary"}
                                                className="font-mono text-[9px] uppercase tracking-widest"
                                            >
                                                {project.status ?? "published"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="hidden whitespace-nowrap px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-foreground/60 lg:table-cell">
                                            {formatDate(project.dateCreated)}
                                        </TableCell>
                                        <TableCell className="px-4 py-3">
                                            <div className="flex justify-center">
                                                <Switch
                                                    checked={Boolean(project.featured)}
                                                    onCheckedChange={(checked) => void toggleFeatured(project, checked)}
                                                    disabled={savingFeatured === project.id}
                                                    aria-label={`${project.featured ? "Remove" : "Mark"} ${project.title} as featured on the Work page`}
                                                />
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-2">
                                                {externalUrl && (
                                                    <Button
                                                        asChild
                                                        variant="ghost"
                                                        size="icon"
                                                        className="rounded-lg"
                                                    >
                                                        <a
                                                            href={externalUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            aria-label={`Open ${project.title}`}
                                                        >
                                                            <HiOutlineArrowTopRightOnSquare className="w-4 h-4" />
                                                        </a>
                                                    </Button>
                                                )}
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="icon"
                                                    className="rounded-lg border-border hover:bg-secondary"
                                                >
                                                    <Link
                                                        href={`/admin/portfolio/${encodeURIComponent(project.id)}`}
                                                        aria-label={`Edit ${project.title}`}
                                                    >
                                                        <HiOutlinePencilSquare className="w-4 h-4" />
                                                    </Link>
                                                </Button>
                                                <DeleteConfirmDialog
                                                    itemType="project"
                                                    itemName={project.title}
                                                    onConfirm={() => handleDelete(project.id)}
                                                    trigger={
                                                        <Button
                                                            variant="destructive"
                                                            size="icon"
                                                            className="rounded-lg"
                                                            aria-label={`Delete ${project.title}`}
                                                        >
                                                            <HiOutlineTrash className="w-4 h-4" />
                                                        </Button>
                                                    }
                                                />
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                            {projects.length === 0 && (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell
                                        colSpan={7}
                                        className="py-20 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/60"
                                    >
                                        No projects yet. Click “Add Project” to create your first one.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
