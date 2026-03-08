'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LayoutDashboard, Mic, LogOut } from 'lucide-react';
import Link from 'next/link';

interface ProfileDropdownProps {
  email: string;
  name?: string;
  picture?: string;
}

export function ProfileDropdown({ email, name, picture }: ProfileDropdownProps) {
  const initials = (name ?? email)
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white text-sm font-bold focus:outline-none hover:opacity-80 transition-opacity overflow-hidden shrink-0">
        {picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={picture} alt={name ?? email} className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="font-normal">
          <p className="text-sm font-semibold truncate">{name ?? 'Account'}</p>
          <p className="text-xs text-muted-foreground truncate">{email}</p>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link href="/dashboard" className="flex items-center gap-2 cursor-pointer">
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link href="/order" className="flex items-center gap-2 cursor-pointer">
            <Mic className="h-4 w-4" />
            Try Demo
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <a href="/auth/logout" className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive">
            <LogOut className="h-4 w-4" />
            Sign out
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
