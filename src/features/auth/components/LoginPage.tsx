/**
 * LoginPage - Main login screen
 * ==============================
 * Shows VKX logo, login button, and manual token input.
 */

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, Loader2, Key, ExternalLink } from 'lucide-react';
import { LoginButton } from './LoginButton';
import { useAuth } from '../hooks/useAuth';

export function LoginPage() {
  const { login, isLoading, error, clearError } = useAuth();
  const [token, setToken] = useState('');
  const [showTokenInput, setShowTokenInput] = useState(false);

  const handleTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (token.trim()) {
      await login(token);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {/* VKX Logo */}
          <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <span className="text-3xl font-bold">VKX</span>
          </div>
          <CardTitle className="text-2xl">Добро пожаловать в VKX</CardTitle>
          <CardDescription>
            Неофициальный десктоп клиент для ВКонтакте
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Error message */}
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto h-auto p-1"
                onClick={clearError}
              >
                &times;
              </Button>
            </div>
          )}

          {/* Main login button */}
          <LoginButton className="w-full" size="lg" />

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">или</span>
            </div>
          </div>

          {/* Manual token input toggle */}
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => setShowTokenInput(!showTokenInput)}
          >
            <Key className="size-4" />
            <span>Ввести токен вручную</span>
          </Button>

          {/* Manual token input form */}
          {showTokenInput && (
            <form onSubmit={handleTokenSubmit} className="space-y-3">
              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="Вставьте access_token"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  disabled={isLoading}
                />
                <p className="text-xs text-muted-foreground">
                  После авторизации в браузере скопируйте access_token из адресной
                  строки и вставьте сюда.
                </p>
              </div>
              <Button type="submit" className="w-full" disabled={isLoading || !token.trim()}>
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Вход...</span>
                  </>
                ) : (
                  <span>Войти с токеном</span>
                )}
              </Button>
            </form>
          )}

          {/* Help text */}
          <div className="space-y-2 pt-4 text-center text-xs text-muted-foreground">
            <p>
              Нажмите "Войти через VK", авторизуйтесь в браузере, затем скопируйте
              токен из URL и вставьте в поле выше.
            </p>
            <a
              href="https://dev.vk.com/api/access-token/getting-started"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              <ExternalLink className="size-3" />
              Как получить токен?
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
