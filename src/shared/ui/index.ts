/**
 * SHARED UI COMPONENTS
 * ====================
 *
 * This folder contains shared UI components based on shadcn/ui.
 * Components are styled with Tailwind CSS and use the VKX theme variables.
 *
 * Visual theme editor: https://tweakcn.com
 */

// Button
export { Button, buttonVariants } from "./button"
export type { ButtonProps } from "./button"

// Input
export { Input, inputVariants } from "./input"
export type { InputProps } from "./input"

// Textarea
export { Textarea, textareaVariants } from "./textarea"
export type { TextareaProps } from "./textarea"

// Avatar
export { Avatar, AvatarImage, AvatarFallback, avatarVariants } from "./avatar"
export type { AvatarProps } from "./avatar"

// Badge
export { Badge, badgeVariants } from "./badge"
export type { BadgeProps } from "./badge"

// Card
export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
} from "./card"

// Dialog
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "./dialog"

// Dropdown Menu
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from "./dropdown-menu"

// Scroll Area
export { ScrollArea, ScrollBar } from "./scroll-area"

// Separator
export { Separator } from "./separator"

// Skeleton
export { Skeleton } from "./skeleton"
export type { SkeletonProps } from "./skeleton"

// Tabs
export { Tabs, TabsList, TabsTrigger, TabsContent } from "./tabs"

// Tooltip
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./tooltip"

// Slider
export { Slider, sliderVariants } from "./slider"
export type { SliderProps } from "./slider"

// Switch
export { Switch, switchVariants } from "./switch"
export type { SwitchProps } from "./switch"

// Context Menu
export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
} from "./context-menu"
