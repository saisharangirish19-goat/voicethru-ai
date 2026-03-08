'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ShoppingBag, LayoutGrid, Settings } from 'lucide-react';
import { storeConfig } from '@/lib/store-config';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/dashboard/products', label: 'Products', icon: LayoutGrid },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function MobileTopBar() {
  return (
    <header className="flex lg:hidden h-[72px] items-center gap-2.5 px-4 border-b bg-card shrink-0">
      <Image src={storeConfig.logo} alt={storeConfig.name} width={32} height={32} className="shrink-0" />
      <div className="min-w-0">
        <p className="text-sm font-semibold truncate">{storeConfig.name}</p>
        <p className="text-[11px] text-muted-foreground">Admin</p>
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="flex lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-card">
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + '/');
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
              active ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            <Icon className={cn('h-5 w-5', active && 'text-primary')} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
