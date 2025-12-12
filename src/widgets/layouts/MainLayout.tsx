import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/widgets/sidebar";
import { MusicPlayer } from "@/features/music";

/**
 * MainLayout - Primary application layout wrapper
 *
 * Structure:
 * ┌─────────────────────────────────────┐
 * │  Sidebar (64px)  │    Content       │
 * │  ┌─────────────┐ │                  │
 * │  │ Logo VKX    │ │                  │
 * │  ├─────────────┤ │   <Outlet />     │
 * │  │ Messages    │ │                  │
 * │  │ News        │ │                  │
 * │  │ Music       │ │                  │
 * │  │ Settings    │ │                  │
 * │  ├─────────────┤ │                  │
 * │  │ User Avatar │ │                  │
 * │  └─────────────┘ │                  │
 * ├─────────────────────────────────────┤
 * │         Music Player Bar            │
 * └─────────────────────────────────────┘
 */
export function MainLayout() {
  const location = useLocation();
  const isFullscreenMusic = location.pathname === "/music";

  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar />

        {/* Main content */}
        <main className="flex-1 bg-card overflow-auto">
          <Outlet />
        </main>
      </div>

      {/* Music player bar - always visible at bottom (hidden on full-screen music page) */}
      {!isFullscreenMusic && <MusicPlayer />}
    </div>
  );
}
