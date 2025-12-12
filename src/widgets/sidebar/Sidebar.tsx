import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PanelLeftClose, PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { SidebarNav, navItems } from "./SidebarNav";
import { SidebarUser } from "./SidebarUser";

interface SidebarProps {
  defaultCollapsed?: boolean;
}

export function Sidebar({ defaultCollapsed = false }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const navigate = useNavigate();
  const location = useLocation();

  // Keyboard shortcuts for navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Check for Cmd (Mac) or Ctrl (Windows/Linux)
      if (e.metaKey || e.ctrlKey) {
        const key = e.key;
        const navItem = navItems[parseInt(key) - 1];

        if (navItem && key >= "1" && key <= "4") {
          e.preventDefault();
          navigate(navItem.to);
        }

        // Cmd+B to toggle sidebar
        if (key === "b") {
          e.preventDefault();
          setCollapsed((prev) => !prev);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  // Save scroll position when navigating
  useEffect(() => {
    const scrollPositions = new Map<string, number>();

    return () => {
      const main = document.querySelector("main");
      if (main) {
        scrollPositions.set(location.pathname, main.scrollTop);
      }
    };
  }, [location.pathname]);

  return (
    <aside
      className={cn(
        "flex flex-col border-r border-border bg-card transition-all duration-200",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Logo */}
      <div className={cn("p-4 flex items-center", collapsed ? "justify-center" : "justify-between")}>
        {!collapsed && (
          <div>
            <h1 className="text-xl font-bold text-primary">VKX</h1>
            <p className="text-xs text-muted-foreground">Unofficial VK Client</p>
          </div>
        )}
        {collapsed && <h1 className="text-xl font-bold text-primary">V</h1>}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setCollapsed((prev) => !prev)}
              className={collapsed ? "absolute right-2 top-4" : ""}
            >
              {collapsed ? (
                <PanelLeft className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            {collapsed ? "Expand sidebar" : "Collapse sidebar"} (Cmd+B)
          </TooltipContent>
        </Tooltip>
      </div>

      <Separator />

      {/* Navigation */}
      <ScrollArea className="flex-1">
        <SidebarNav collapsed={collapsed} />
      </ScrollArea>

      <Separator />

      {/* User section */}
      <SidebarUser collapsed={collapsed} />
    </aside>
  );
}
