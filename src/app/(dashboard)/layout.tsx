"use client";

import Link from 'next/link';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, FolderKanban, LogOut } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  return (
    <div className="flex flex-col md:flex-row h-screen overflow-hidden bg-background">
      <aside className="w-full md:w-64 bg-card text-card-foreground border-r flex flex-col p-4 md:space-y-6">
        <div className="text-2xl font-bold text-primary mb-4 md:mb-0 px-2 tracking-tight">PulseBoard</div>
        <nav className="flex-1 space-y-1">
          <Link href="/dashboard" className={`flex items-center px-4 py-2 rounded-md font-medium transition-colors ${pathname.includes('/dashboard') ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}`}>
            <LayoutDashboard className="mr-3 h-5 w-5" /> Dashboard
          </Link>
          <Link href="/projects" className={`flex items-center px-4 py-2 rounded-md font-medium transition-colors ${pathname.includes('/projects') ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}`}>
            <FolderKanban className="mr-3 h-5 w-5" /> Projects
          </Link>
        </nav>
        <div className="mt-auto border-t pt-4">
          <div className="text-sm font-medium px-4 mb-3 truncate">{user?.name}</div>
          <Button variant="ghost" className="w-full text-destructive flex justify-start hover:text-destructive hover:bg-destructive/10" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto bg-muted/10 p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}
