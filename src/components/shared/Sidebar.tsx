'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import { 
  CalendarDays, 
  LayoutDashboard, 
  Users, 
  BarChart3, 
  Settings,
  History,
  UserCircle,
  Mail
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();
  const role = useAuthStore((state) => state.user?.role);

  const teacherLinks = [
    { href: "/teacher/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/teacher/meetings/create", label: "Create Meeting", icon: CalendarDays },
    { href: "/teacher/meetings", label: "Meetings", icon: CalendarDays },
    { href: "/teacher/invitations", label: "Invite Students", icon: Mail },
    { href: "/teacher/students", label: "Students", icon: Users },
    { href: "/teacher/reports", label: "Reports", icon: BarChart3 },
    { href: "/teacher/settings", label: "Settings", icon: Settings },
  ];

  const studentLinks = [
    { href: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/student/my-meetings", label: "My Meetings", icon: CalendarDays },
    { href: "/student/history", label: "History", icon: History },
    { href: "/student/profile", label: "Profile", icon: UserCircle },
  ];

  const links = role === 'TEACHER' ? teacherLinks : (role === 'STUDENT' ? studentLinks : []);

  return (
    <aside className="w-64 border-r bg-background/60 backdrop-blur-xl hidden md:flex flex-col h-[calc(100vh-3.5rem)] sticky top-14 shadow-sm relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 -left-12 w-32 h-32 bg-primary/10 rounded-full blur-3xl opacity-50 pointer-events-none" />
      
      <div className="p-4 flex-1 overflow-y-auto">
        <h3 className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 mt-2">
          {role === 'TEACHER' ? 'Teacher Tools' : 'Student Tools'}
        </h3>
        <nav className="flex flex-col gap-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            // Exact match for /meetings vs /meetings/create to prevent double highlighting
            const isActive = pathname === link.href || (link.href !== '/teacher/meetings' && link.href !== '/student/my-meetings' && pathname.startsWith(link.href));
            
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-300 relative overflow-hidden",
                  isActive 
                    ? "text-primary shadow-sm" 
                    : "text-muted-foreground hover:text-foreground hover:bg-primary/5 hover:translate-x-1"
                )}
              >
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/15 to-primary/5 opacity-100 transition-opacity duration-300" />
                )}
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                )}
                <Icon className={cn(
                  "h-4 w-4 relative z-10 transition-transform duration-300",
                  isActive ? "scale-110" : "group-hover:scale-110"
                )} />
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 mt-auto border-t bg-background/50 backdrop-blur-sm">
        <div className="rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 p-4 border border-primary/10 shadow-sm relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-primary/20 rounded-full blur-xl opacity-70 pointer-events-none" />
          <h4 className="text-sm font-semibold mb-1 relative z-10">Need Help?</h4>
          <p className="text-xs text-muted-foreground mb-3 relative z-10">Check our documentation or contact support.</p>
          <button className="text-xs font-medium bg-background text-foreground px-3 py-1.5 rounded-md border shadow-sm hover:bg-muted transition-colors relative z-10 w-full">
            View Docs
          </button>
        </div>
      </div>
    </aside>
  );
}
