'use client'

import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import {
    HiOutlineBriefcase,
    HiOutlineArrowLeftOnRectangle,
    HiOutlineExclamationTriangle,
    HiOutlineHome,
    HiOutlineNewspaper,
    HiOutlineSparkles
} from "react-icons/hi2";

export default function AdminDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState(false);

    useEffect(() => {
        const verificationTimeout = window.setTimeout(() => {
            setLoading(false);
            router.replace("/admin/login");
        }, 4000);

        const unsubscribe = onAuthStateChanged(
            auth,
            (currentUser) => {
                window.clearTimeout(verificationTimeout);
                setUser(currentUser);
                setLoading(false);

                if (!currentUser) {
                    router.replace("/admin/login");
                }
            },
            (error) => {
                window.clearTimeout(verificationTimeout);
                console.error("Admin authentication check failed:", error);
                setAuthError(true);
                setLoading(false);
            }
        );
        return () => {
            window.clearTimeout(verificationTimeout);
            unsubscribe();
        };
    }, [router]);

    const handleLogout = async () => {
        await signOut(auth);
        router.push("/admin/login");
    };

    if (loading) return (
        <div
            role="status"
            aria-live="polite"
            className="flex min-h-screen items-center justify-center font-mono text-[10px] uppercase tracking-[0.3em] text-foreground"
        >
            Verifying access&hellip;
        </div>
    );

    if (authError) return (
        <div className="flex min-h-screen items-center justify-center px-4">
            <div className="max-w-md space-y-5 text-center">
                <HiOutlineExclamationTriangle className="mx-auto h-8 w-8 text-destructive" aria-hidden="true" />
                <h1 className="text-2xl font-bold font-syne">Access check failed</h1>
                <p className="text-sm leading-6 text-foreground">
                    Your session could not be verified. Sign in again to continue.
                </p>
                <Button asChild variant="outline">
                    <Link href="/admin/login">Go to sign in</Link>
                </Button>
            </div>
        </div>
    );

    if (!user) return null;

    return (
        <div className="min-h-screen bg-background p-4 sm:p-8 md:p-12">
            <div className="max-w-6xl mx-auto space-y-12">
                <header className="space-y-8 pb-12 border-b border-border">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                        <div className="space-y-1">
                            <h1 className="text-4xl md:text-5xl font-bold font-syne tracking-tight">Dashboard</h1>
                            <p className="font-mono text-[10px] text-foreground uppercase tracking-widest">
                                Welcome back, {user.displayName}
                            </p>
                        </div>
                        <Button
                            onClick={handleLogout}
                            variant="ghost"
                            className="font-mono text-[10px] uppercase tracking-widest gap-2"
                        >
                            <HiOutlineArrowLeftOnRectangle className="w-4 h-4" />
                            Sign Out
                        </Button>
                    </div>
                    <AdminNav />
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Link href="/" className="group">
                        <div className="h-full bg-card border border-border p-8 rounded-[32px] transition-all duration-300 hover:bg-secondary/50 flex flex-col gap-6">
                            <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center transition-transform group-hover:scale-110">
                                <HiOutlineHome className="w-6 h-6 text-foreground" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold font-syne">Home</h3>
                                <p className="text-foreground text-sm leading-relaxed">
                                    Open the live site and check what visitors see.
                                </p>
                            </div>
                        </div>
                    </Link>

                    <Link href="/admin/blog" className="group">
                        <div className="h-full bg-card border border-border p-8 rounded-[32px] transition-all duration-300 hover:bg-secondary/50 flex flex-col gap-6">
                            <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center transition-transform group-hover:scale-110">
                                <HiOutlineNewspaper className="w-6 h-6 text-foreground" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold font-syne">Writing</h3>
                                <p className="text-foreground text-sm leading-relaxed">
                                    Write, edit, or remove posts from your writing.
                                </p>
                            </div>
                        </div>
                    </Link>

                    <Link href="/admin/portfolio" className="group">
                        <div className="h-full bg-card border border-border p-8 rounded-[32px] transition-all duration-300 hover:bg-secondary/50 flex flex-col gap-6">
                            <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center transition-transform group-hover:scale-110">
                                <HiOutlineBriefcase className="w-6 h-6 text-foreground" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold font-syne">Portfolio</h3>
                                <p className="text-foreground text-sm leading-relaxed">
                                    Add, edit, or remove projects from your portfolio collection.
                                </p>
                            </div>
                        </div>
                    </Link>
                </div>

                <section className="bg-secondary/20 rounded-[40px] p-8 md:p-12 border border-border">
                    <div className="flex items-center gap-4 mb-8 text-[#8B8B6B]">
                        <HiOutlineSparkles className="w-6 h-6" />
                        <h2 className="font-mono text-[10px] uppercase tracking-widest">Quick Tips</h2>
                    </div>
                    <p className="text-lg md:text-xl text-foreground leading-relaxed max-w-3xl">
                        Writing and Portfolio both open as tables: click any row to edit it. Changes go live across the site immediately.
                    </p>
                </section>
            </div>
        </div>
    );
}
