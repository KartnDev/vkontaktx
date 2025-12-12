import { RouterProvider } from "react-router-dom";
import { AuthGuard } from "@/features/auth";
import { router } from "./router";

/**
 * App - Root application component
 *
 * Sets up React Router for client-side navigation.
 * AuthGuard wraps the router to require authentication.
 * Routes are defined in ./router.tsx
 */
function App() {
  return (
    <AuthGuard>
      <RouterProvider router={router} />
    </AuthGuard>
  );
}

export default App;
