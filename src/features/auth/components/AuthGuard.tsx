/**
 * AuthGuard - Protected route wrapper
 * ====================================
 * Shows LoginPage if user is not authenticated.
 * Shows loading state during initialization.
 */

import { useEffect, type ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import { LoginPage } from './LoginPage';
import { Loader2 } from 'lucide-react';

interface AuthGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AuthGuard({ children, fallback }: AuthGuardProps) {
  const { isAuthenticated, isLoading, initialize } = useAuth();

  // Initialize auth on mount (checks stored token)
  useEffect(() => {
    initialize();
  }, [initialize]);

  // Show loading spinner during initialization
  if (isLoading) {
    return (
      fallback || (
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-4">
            <div className="flex size-20 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <span className="text-3xl font-bold">VKX</span>
            </div>
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Загрузка...</p>
          </div>
        </div>
      )
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Render protected content
  return <>{children}</>;
}
