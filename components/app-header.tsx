"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Wine, Plus, LayoutGrid, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

export function AppHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 sm:h-16 items-center justify-between px-3 sm:px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold text-base sm:text-lg hover:opacity-80 transition-opacity glitch-effect"
        >
          <Wine className="h-5 w-5 sm:h-6 sm:w-6 text-primary animate-neon-pulse" />
          <span className="hidden xs:inline font-mono">WEINVERKOSTUNG</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Button
            variant={pathname === "/" ? "default" : "ghost"}
            size="sm"
            asChild
            className="h-8 sm:h-9 px-2 sm:px-3 font-mono"
          >
            <Link href="/" className="flex items-center gap-1 sm:gap-2">
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline text-sm">ÜBERSICHT</span>
            </Link>
          </Button>
          <Button
            variant={pathname === "/wineries" ? "default" : "ghost"}
            size="sm"
            asChild
            className="h-8 sm:h-9 px-2 sm:px-3 font-mono"
          >
            <Link href="/wineries" className="flex items-center gap-1 sm:gap-2">
              <Building2 className="h-4 w-4" />
              <span className="hidden sm:inline text-sm">WEINGÜTER</span>
            </Link>
          </Button>
          <Button
            variant={pathname === "/new" ? "default" : "ghost"}
            size="sm"
            asChild
            className="h-8 sm:h-9 px-2 sm:px-3 font-mono"
          >
            <Link href="/new" className="flex items-center gap-1 sm:gap-2">
              <Plus className="h-4 w-4" />
              <span className="hidden md:inline text-sm">NEUE NOTIZ</span>
            </Link>
          </Button>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
