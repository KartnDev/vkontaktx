/**
 * UserMenu - User avatar and dropdown menu
 * =========================================
 * Shows user avatar and name in sidebar.
 * Dropdown with profile and logout options.
 */

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, User, Settings, ChevronDown } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useUserInitials, useUserDisplayName } from '../hooks/useUser';

interface UserMenuProps {
  compact?: boolean;
}

export function UserMenu({ compact = false }: UserMenuProps) {
  const { user, logout, isLoading } = useAuth();
  const displayName = useUserDisplayName();
  const initials = useUserInitials();

  if (!user) {
    return null;
  }

  if (compact) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full">
            <Avatar className="size-8">
              <AvatarImage src={user.photo} alt={displayName} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <UserMenuContent
          displayName={displayName}
          user={user}
          initials={initials}
          onLogout={logout}
          isLoading={isLoading}
        />
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="w-full justify-start gap-3 px-3">
          <Avatar className="size-8">
            <AvatarImage src={user.photo} alt={displayName} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <span className="flex-1 truncate text-left">{displayName}</span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <UserMenuContent
        displayName={displayName}
        user={user}
        initials={initials}
        onLogout={logout}
        isLoading={isLoading}
      />
    </DropdownMenu>
  );
}

interface UserMenuContentProps {
  displayName: string;
  user: { id: number; photo: string };
  initials: string;
  onLogout: () => void;
  isLoading: boolean;
}

function UserMenuContent({
  displayName,
  user,
  initials,
  onLogout,
  isLoading,
}: UserMenuContentProps) {
  return (
    <DropdownMenuContent className="w-56" align="end" sideOffset={8}>
      <DropdownMenuLabel className="font-normal">
        <div className="flex items-center gap-3">
          <Avatar className="size-10">
            <AvatarImage src={user.photo} alt={displayName} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{displayName}</p>
            <p className="text-xs leading-none text-muted-foreground">
              ID: {user.id}
            </p>
          </div>
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem disabled>
        <User className="size-4" />
        <span>Мой профиль</span>
      </DropdownMenuItem>
      <DropdownMenuItem disabled>
        <Settings className="size-4" />
        <span>Настройки</span>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        onClick={onLogout}
        disabled={isLoading}
        variant="destructive"
      >
        <LogOut className="size-4" />
        <span>Выйти</span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
}
