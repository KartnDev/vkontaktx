import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { MessageSquare, Newspaper, Music, Settings } from "lucide-react";

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  shortcut: string;
}

const navItems: NavItem[] = [
  {
    to: "/messenger",
    icon: <MessageSquare className="size-5" />,
    label: "Messenger",
    shortcut: "Cmd+1",
  },
  {
    to: "/newsfeed",
    icon: <Newspaper className="size-5" />,
    label: "Newsfeed",
    shortcut: "Cmd+2",
  },
  {
    to: "/music",
    icon: <Music className="size-5" />,
    label: "Music",
    shortcut: "Cmd+3",
  },
  {
    to: "/settings",
    icon: <Settings className="size-5" />,
    label: "Settings",
    shortcut: "Cmd+4",
  },
];

interface SidebarNavProps {
  collapsed?: boolean;
}

export function SidebarNav({ collapsed = false }: SidebarNavProps) {
  return (
    <nav className="flex flex-col gap-1 p-2">
      {navItems.map((item) => (
        <NavItem key={item.to} item={item} collapsed={collapsed} />
      ))}
    </nav>
  );
}

interface NavItemComponentProps {
  item: NavItem;
  collapsed: boolean;
}

function NavItem({ item, collapsed }: NavItemComponentProps) {
  const buttonContent = (
    <NavLink to={item.to} className="w-full">
      {({ isActive }) => (
        <Button
          variant={isActive ? "secondary" : "ghost"}
          className={cn(
            "w-full gap-3",
            collapsed ? "justify-center px-0" : "justify-start"
          )}
        >
          {item.icon}
          {!collapsed && <span>{item.label}</span>}
        </Button>
      )}
    </NavLink>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{buttonContent}</TooltipTrigger>
        <TooltipContent side="right">
          <p>{item.label}</p>
          <p className="text-xs text-muted-foreground">{item.shortcut}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return buttonContent;
}

export { navItems };
