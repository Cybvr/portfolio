'use client'

import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { collection, getDocs, doc, deleteDoc, query, orderBy } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
    HiOutlineEye,
    HiOutlineEllipsisVertical,
} from "react-icons/hi2";
import Image from "next/image";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import type { BlogPost } from "@/types/blog";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import { AdminNav } from "@/components/admin/AdminNav";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const headClassName = "px-4 font-mono text-[10px] uppercase tracking-widest text-foreground/60";

function formatPostDate(value?: string) {
    if (!value) return "No publish date";

    const parsedDate = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    if (Number.isNaN(parsedDate.getTime())) return value;

    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export default function BlogManagement() {
    const router = useRouter();
    const { toast } = useToast();
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (!user) {
                router.push("/admin/login");
            } else {
                fetchPosts();
            }
        });
        return () => unsubscribe();
    }, [router]);

    async function fetchPosts() {
        try {
            const q = query(collection(db, 'jpblog'), orderBy('date', 'desc'));
            const querySnapshot = await getDocs(q);
            const data = querySnapshot.docs.map(d => ({ ...d.data() })) as BlogPost[];
            setPosts(data);
        } catch (error) {
            console.error("Error fetching posts:", error);
        } finally {
            setLoading(false);
        }
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteDoc(doc(db, "jpblog", id));
            toast({ title: "Post deleted" });
            await fetchPosts();
        } catch (error) {
            toast({ title: "Error deleting post", variant: "destructive" });
            throw error;
        }
    };

    if (loading) return (
        <div className="h-screen flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.3em]">
            Loading Writing...
        </div>
    );

    return (
        <div className="min-h-screen bg-background p-4 sm:p-8 md:p-12">
            <div className="max-w-7xl mx-auto space-y-10">
                <header className="space-y-6">
                    <AdminNav />
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                        <div className="space-y-2">
                            <h1 className="text-4xl md:text-5xl font-bold font-syne tracking-tight">Writing</h1>
                            <p className="font-mono text-[10px] uppercase tracking-widest text-foreground/60">
                                {posts.length} {posts.length === 1 ? "post" : "posts"}
                            </p>
                        </div>

                        <Link href="/admin/blog/new">
                            <Button className="rounded-xl gap-2 font-medium h-12 px-6 shadow-lg shadow-black/5">
                                <HiOutlinePlus className="w-5 h-5" />
                                Add Post
                            </Button>
                        </Link>
                    </div>
                </header>

                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className={`${headClassName} w-[104px]`}>Cover</TableHead>
                                <TableHead className={headClassName}>Post</TableHead>
                                <TableHead className={`${headClassName} hidden sm:table-cell`}>Status</TableHead>
                                <TableHead className={`${headClassName} hidden md:table-cell`}>Published</TableHead>
                                <TableHead className={`${headClassName} text-right`}>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {posts.map((post) => {
                                const cover = post.coverImage || post.thumbnail;

                                return (
                                    <TableRow key={post.id} className="hover:bg-muted/40">
                                        <TableCell className="px-4 py-3">
                                            <div className="relative h-12 w-20 overflow-hidden rounded-sm border border-border bg-secondary/40">
                                                {cover ? (
                                                    <Image
                                                        src={cover}
                                                        alt=""
                                                        fill
                                                        sizes="80px"
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center font-mono text-[8px] uppercase tracking-widest text-foreground/50">
                                                        None
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-4 py-3">
                                            <Link
                                                href={`/admin/blog/${post.id}`}
                                                className="block space-y-1 transition-colors hover:text-primary"
                                            >
                                                <span className="block font-syne text-base font-bold leading-tight">
                                                    {post.title}
                                                </span>
                                                <span className="block font-mono text-[9px] uppercase tracking-widest text-foreground/50">
                                                    {post.category || "Uncategorised"}
                                                </span>
                                            </Link>
                                        </TableCell>
                                        <TableCell className="hidden px-4 py-3 sm:table-cell">
                                            <Badge
                                                variant={post.status === "draft" ? "outline" : "secondary"}
                                                className="font-mono text-[9px] uppercase tracking-widest"
                                            >
                                                {post.status ?? "published"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="hidden whitespace-nowrap px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-foreground/60 md:table-cell">
                                            {formatPostDate(post.date)}
                                        </TableCell>
                                        <TableCell className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="icon"
                                                    className="rounded-lg border-border hover:bg-secondary"
                                                >
                                                    <Link
                                                        href={`/admin/blog/${post.id}`}
                                                        aria-label={`Edit ${post.title}`}
                                                    >
                                                        <HiOutlinePencilSquare className="w-4 h-4" />
                                                    </Link>
                                                </Button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="rounded-lg"
                                                            aria-label={`More actions for ${post.title}`}
                                                        >
                                                            <HiOutlineEllipsisVertical className="h-5 w-5" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48">
                                                        <DropdownMenuLabel>Post actions</DropdownMenuLabel>
                                                        <DropdownMenuItem onSelect={() => router.push(`/writing/${post.id}`)}>
                                                            <HiOutlineEye />
                                                            View detail
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onSelect={() => router.push(`/admin/blog/${post.id}`)}>
                                                            <HiOutlinePencilSquare />
                                                            Edit post
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DeleteConfirmDialog
                                                            itemType="post"
                                                            itemName={post.title}
                                                            onConfirm={() => handleDelete(post.id)}
                                                            trigger={
                                                                <DropdownMenuItem
                                                                    onSelect={(event) => event.preventDefault()}
                                                                    className="text-destructive focus:text-destructive"
                                                                >
                                                                    <HiOutlineTrash />
                                                                    Delete post
                                                                </DropdownMenuItem>
                                                            }
                                                        />
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                            {posts.length === 0 && (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell
                                        colSpan={5}
                                        className="py-20 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/60"
                                    >
                                        No posts yet. Click “Add Post” to create your first one.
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
