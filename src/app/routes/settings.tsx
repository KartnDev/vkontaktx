import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Moon,
  Sun,
  Bell,
  Volume2,
  Globe,
  Shield,
  Info,
  LogOut,
} from "lucide-react";

/**
 * Settings Page
 * Application settings and preferences
 */
export function SettingsPage() {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your preferences</p>
        </div>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sun className="size-5" />
              Appearance
            </CardTitle>
            <CardDescription>Customize how VKX looks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <SettingItem
              icon={<Moon className="size-4" />}
              title="Dark Mode"
              description="Use dark theme"
            >
              <Switch defaultChecked />
            </SettingItem>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="size-5" />
              Notifications
            </CardTitle>
            <CardDescription>Configure notification preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <SettingItem
              icon={<Bell className="size-4" />}
              title="Push Notifications"
              description="Receive notifications for new messages"
            >
              <Switch defaultChecked />
            </SettingItem>
            <Separator />
            <SettingItem
              icon={<Volume2 className="size-4" />}
              title="Sound"
              description="Play sound for notifications"
            >
              <Switch defaultChecked />
            </SettingItem>
          </CardContent>
        </Card>

        {/* Language */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="size-5" />
              Language
            </CardTitle>
            <CardDescription>Choose your preferred language</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline">English</Button>
          </CardContent>
        </Card>

        {/* Privacy */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="size-5" />
              Privacy
            </CardTitle>
            <CardDescription>Privacy and security settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <SettingItem
              icon={<Shield className="size-4" />}
              title="Online Status"
              description="Show when you're online"
            >
              <Switch defaultChecked />
            </SettingItem>
          </CardContent>
        </Card>

        {/* About */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="size-5" />
              About
            </CardTitle>
            <CardDescription>VKX v0.1.0</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              VKX is an unofficial desktop client for VKontakte.
              Built with Tauri, React, and TypeScript.
            </p>
          </CardContent>
        </Card>

        {/* Logout */}
        <Button variant="destructive" className="w-full gap-2">
          <LogOut className="size-4" />
          Sign Out
        </Button>
      </div>
    </ScrollArea>
  );
}

interface SettingItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}

function SettingItem({ icon, title, description, children }: SettingItemProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="text-muted-foreground">{icon}</div>
        <div>
          <p className="font-medium">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
