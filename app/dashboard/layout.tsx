import type { ReactNode } from 'react';
import { SidebarNav } from '@/components/dashboard/sidebar-nav';
import { MobileTopBar, MobileBottomNav } from '@/components/dashboard/mobile-nav';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <SidebarNav />

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <MobileTopBar />

        <main className="flex-1 overflow-y-auto bg-background pb-16 lg:pb-0">
          {children}
        </main>
      </div>

      {/* Mobile bottom tabs */}
      <MobileBottomNav />
    </div>
  );
}
