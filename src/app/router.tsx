import { createBrowserRouter, Navigate } from "react-router-dom";
import { MainLayout } from "@/widgets/layouts";
import { MessengerPage } from "./routes/messenger";
import { NewsfeedPage } from "./routes/newsfeed";
import { MusicPage } from "./routes/music";
import { SettingsPage } from "./routes/settings";

/**
 * Application Router Configuration
 *
 * Routes:
 * - / -> redirects to /messenger
 * - /messenger - Chat list and conversations
 * - /newsfeed - News feed
 * - /music - Full-screen music player
 * - /settings - Application settings
 */
export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/messenger" replace />,
      },
      {
        path: "messenger",
        element: <MessengerPage />,
      },
      {
        path: "newsfeed",
        element: <NewsfeedPage />,
      },
      {
        path: "music",
        element: <MusicPage />,
      },
      {
        path: "settings",
        element: <SettingsPage />,
      },
    ],
  },
]);
