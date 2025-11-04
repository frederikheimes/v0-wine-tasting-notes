"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"

export interface ComboboxOption {
  label: string
  value: string
}

interface SimpleComboboxProps {
  options: ComboboxOption[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  emptyText?: string
  searchPlaceholder?: string
  allowCustom?: boolean
  onCreateNew?: (value: string) => void
  className?: string
}

export const SimpleCombobox = React.memo(function SimpleCombobox({
  options,
  value,
  onValueChange,
  placeholder = "Select...",
  emptyText = "No results found.",
  searchPlaceholder = "Search...",
  allowCustom = false,
  onCreateNew,
  className,
}: SimpleComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  const uniqueOptions = React.useMemo(() => {
    const valueMap = new Map<string, ComboboxOption>()
    options.forEach((opt) => {
      if (!valueMap.has(opt.value)) {
        valueMap.set(opt.value, opt)
      }
    })
    return Array.from(valueMap.values())
  }, [options])

  const filtered = React.useMemo(() => {
    if (!search) return uniqueOptions
    const lower = search.toLowerCase()
    return uniqueOptions.filter((opt) => opt.label.toLowerCase().includes(lower))
  }, [uniqueOptions, search])

  const selectedLabel = React.useMemo(() => {
    const selected = uniqueOptions.find((opt) => opt.value === value)
    return selected?.label || placeholder
  }, [uniqueOptions, value, placeholder])

  const handleSelect = React.useCallback(
    (selectedValue: string) => {
      onValueChange?.(selectedValue)
      setOpen(false)
      setSearch("")
    },
    [onValueChange],
  )

  const handleCreateNew = React.useCallback(() => {
    if (search && onCreateNew) {
      onCreateNew(search)
      setSearch("")
      setOpen(false)
    }
  }, [search, onCreateNew])

  React.useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 0)
    }
  }, [open])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between font-mono text-xs", !value && "text-muted-foreground", className)}
        >
          <span className="truncate">{selectedLabel}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <div className="flex flex-col">
          <div className="border-b p-2">
            <Input
              ref={inputRef}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 font-mono text-xs"
            />
          </div>

          <ScrollArea className="h-[200px]">
            <div className="p-1">
              {filtered.length === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">{emptyText}</div>
              ) : (
                filtered.map((option, index) => (
                  <button
                    key={`option-${index}`}
                    onClick={() => handleSelect(option.value)}
                    className={cn(
                      "relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden hover:bg-accent hover:text-accent-foreground font-mono",
                      value === option.value && "bg-accent text-accent-foreground",
                    )}
                  >
                    <Check className={cn("mr-2 h-4 w-4", value === option.value ? "opacity-100" : "opacity-0")} />
                    <span className="truncate">{option.label}</span>
                  </button>
                ))
              )}

              {allowCustom && search && filtered.length === 0 && (
                <button
                  onClick={handleCreateNew}
                  className="relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden hover:bg-accent hover:text-accent-foreground font-mono"
                >
                  <span className="truncate">Create "{search}"</span>
                </button>
              )}
            </div>
          </ScrollArea>
        </div>
      </PopoverContent>
    </Popover>
  )
})
