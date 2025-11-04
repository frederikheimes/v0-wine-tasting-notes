"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface Option {
  label: string
  value: string
}

interface UltraSimpleComboboxProps {
  options: Option[]
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  emptyText?: string
  allowCustom?: boolean
  onCustomValue?: (value: string) => void
  disabled?: boolean
}

// Generate a unique ID for each combobox instance to prevent key conflicts
let instanceCounter = 0

export const UltraSimpleCombobox = React.memo(function UltraSimpleCombobox({
  options,
  value,
  onValueChange,
  placeholder = "Select...",
  emptyText = "No results found.",
  allowCustom = false,
  onCustomValue,
  disabled = false,
}: UltraSimpleComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const instanceId = React.useRef(`combobox-${instanceCounter++}`)

  // Simple, fast filtering - case insensitive
  const filtered = React.useMemo(() => {
    if (!search) return options
    const searchLower = search.toLowerCase()
    return options.filter((opt) => opt.label.toLowerCase().includes(searchLower))
  }, [options, search])

  const selectedOption = options.find((opt) => opt.value === value)

  const handleSelect = React.useCallback(
    (selectedValue: string) => {
      onValueChange(selectedValue)
      setOpen(false)
      setSearch("")
    },
    [onValueChange],
  )

  const handleCustom = React.useCallback(() => {
    if (allowCustom && onCustomValue && search.trim()) {
      onCustomValue(search.trim())
      setSearch("")
      setOpen(false)
    }
  }, [allowCustom, onCustomValue, search])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className="w-full justify-between font-normal bg-transparent"
        >
          <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <div className="flex flex-col">
          {/* Search input */}
          <div className="border-b p-2">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent px-2 py-1 text-sm outline-none placeholder:text-muted-foreground"
              autoFocus
            />
          </div>

          {/* Options list */}
          <div className="max-h-[300px] overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">{emptyText}</div>
            ) : (
              filtered.map((option, index) => (
                <button
                  key={`${instanceId.current}-${index}`}
                  onClick={() => handleSelect(option.value)}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground",
                    value === option.value && "bg-accent",
                  )}
                >
                  <Check className={cn("h-4 w-4 shrink-0", value === option.value ? "opacity-100" : "opacity-0")} />
                  <span className="truncate">{option.label}</span>
                </button>
              ))
            )}
          </div>

          {/* Custom value option */}
          {allowCustom && search.trim() && filtered.length === 0 && (
            <button
              onClick={handleCustom}
              className="flex w-full items-center gap-2 border-t px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
            >
              <span className="truncate">Create "{search}"</span>
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
})
