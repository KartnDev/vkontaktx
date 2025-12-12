import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { LogIn, LogOut, User, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthZustand } from "@/features/auth";
import { cn } from "@/lib/utils";

interface SidebarUserProps {
  collapsed?: boolean;
}

export function SidebarUser({ collapsed = false }: SidebarUserProps) {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthZustand();

  if (!isAuthenticated) {
    const loginButton = (
      <Button
        variant="outline"
        className={cn(
          "w-full gap-3",
          collapsed ? "justify-center px-0" : "justify-start"
        )}
      >
        <Avatar className="size-8">
          <AvatarFallback>
            <LogIn className="size-4" />
          </AvatarFallback>
        </Avatar>
        {!collapsed && <span>Sign in with VK</span>}
      </Button>
    );

    if (collapsed) {
      return (
        <div className="p-2">
          <Tooltip>
            <TooltipTrigger asChild>{loginButton}</TooltipTrigger>
            <TooltipContent side="right">Sign in with VK</TooltipContent>
          </Tooltip>
        </div>
      );
    }

    return <div className="p-2">{loginButton}</div>;
  }

  const userButton = (
    <Button
      variant="ghost"
      className={cn(
        "w-full gap-3 h-auto py-2",
        collapsed ? "justify-center px-0" : "justify-start"
      )}
    >
      <Avatar className="size-8">
        <AvatarImage src={user?.photo} alt={user?.firstName} />
        <AvatarFallback>
          {user?.firstName?.[0]}
          {user?.lastName?.[0]}
        </AvatarFallback>
      </Avatar>
      {!collapsed && (
        <div className="flex flex-col items-start text-left">
          <span className="font-medium text-sm">
            {user?.firstName} {user?.lastName}
          </span>
          <span className="text-xs text-muted-foreground">Online</span>
        </div>
      )}
    </Button>
  );

  return (
    <div className="p-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>{userButton}</TooltipTrigger>
              <TooltipContent side="right">
                {user?.firstName} {user?.lastName}
              </TooltipContent>
            </Tooltip>
          ) : (
            userButton
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align={collapsed ? "center" : "start"} side="top">
          <DropdownMenuItem onClick={() => navigate("/profile")}>
            <User className="size-4 mr-2" />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate("/settings")}>
            <Settings className="size-4 mr-2" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout} className="text-destructive">
            <LogOut className="size-4 mr-2" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
