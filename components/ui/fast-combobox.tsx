"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"

type ComboboxOption = string | { label: string; value: string }

interface FastComboboxProps {
  options: ComboboxOption[]
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  allowCustom?: boolean
  onCreateNew?: (value: string) => Promise<void>
  disabled?: boolean
}

export const FastCombobox = React.memo(function FastCombobox({
  options,
  value,
  onValueChange,
  placeholder = "Auswählen...",
  searchPlaceholder = "Suchen...",
  emptyText = "Keine Ergebnisse gefunden.",
  allowCustom = true,
  onCreateNew,
  disabled = false,
}: FastComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [isCreating, setIsCreating] = React.useState(false)
  const [filteredOptions, setFilteredOptions] = React.useState(options)
  const searchInputRef = React.useRef<HTMLInputElement>(null)
  const [isPending, startTransition] = React.useTransition()

  const getOptionLabel = React.useCallback((option: ComboboxOption): string => {
    return typeof option === "string" ? option : option.label
  }, [])

  const getOptionValue = React.useCallback((option: ComboboxOption): string => {
    return typeof option === "string" ? option : option.value
  }, [])

  const getDisplayValue = React.useCallback((): string => {
    if (!value) return placeholder
    const option = options.find((opt) => getOptionValue(opt) === value)
    return option ? getOptionLabel(option) : value
  }, [value, options, placeholder, getOptionLabel, getOptionValue])

  const handleSearch = React.useCallback(
    (searchValue: string) => {
      // Use startTransition to make filtering non-blocking
      startTransition(() => {
        if (!searchValue.trim()) {
          setFilteredOptions(options)
          return
        }

        const lowerSearch = searchValue.toLowerCase()
        const filtered = options.filter((option) => {
          const label = getOptionLabel(option)
          return label.toLowerCase().includes(lowerSearch)
        })
        setFilteredOptions(filtered)
      })
    },
    [options, getOptionLabel],
  )

  const debouncedSearch = React.useMemo(() => {
    let timeoutId: NodeJS.Timeout
    return (value: string) => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => handleSearch(value), 150)
    }
  }, [handleSearch])

  React.useEffect(() => {
    setFilteredOptions(options)
  }, [options])

  React.useEffect(() => {
    if (!open && searchInputRef.current) {
      searchInputRef.current.value = ""
      setFilteredOptions(options)
    }
  }, [open, options])

  const handleSelect = React.useCallback(
    (selectedValue: string) => {
      onValueChange(selectedValue === value ? "" : selectedValue)
      setOpen(false)
    },
    [onValueChange, value],
  )

  const handleCreateNew = React.useCallback(async () => {
    const searchValue = searchInputRef.current?.value
    if (!searchValue || !allowCustom) return

    setIsCreating(true)
    try {
      if (onCreateNew) {
        await onCreateNew(searchValue)
      }
      setOpen(false)
      if (searchInputRef.current) {
        searchInputRef.current.value = ""
      }
    } catch (error) {
      console.error("[v0] Error creating new entry:", error)
    } finally {
      setIsCreating(false)
    }
  }, [allowCustom, onCreateNew])

  const searchValue = searchInputRef.current?.value || ""
  const searchValueExists = React.useMemo(() => {
    return options.some((opt) => {
      const label = getOptionLabel(opt)
      return label.toLowerCase() === searchValue.toLowerCase()
    })
  }, [options, searchValue, getOptionLabel])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-transparent"
          disabled={disabled}
        >
          {getDisplayValue()}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <div className="flex flex-col">
          <div className="flex items-center border-b px-3">
            <input
              ref={searchInputRef}
              type="text"
              placeholder={searchPlaceholder}
              className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
              onChange={(e) => debouncedSearch(e.target.value)}
            />
          </div>

          {allowCustom && searchValue && !searchValueExists && (
            <div className="border-b px-2 py-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={handleCreateNew}
                disabled={isCreating}
                className="w-full justify-start"
              >
                <Plus className="mr-2 h-4 w-4" />
                {isCreating ? "Wird erstellt..." : `"${searchValue}" neu anlegen`}
              </Button>
            </div>
          )}

          <ScrollArea className="max-h-[300px]">
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">{emptyText}</div>
            ) : (
              <div className="p-1">
                {filteredOptions.map((option, index) => {
                  const optionValue = getOptionValue(option)
                  const optionLabel = getOptionLabel(option)
                  const isSelected = value === optionValue

                  return (
                    <button
                      key={`${optionValue}-${index}`}
                      type="button"
                      onClick={() => handleSelect(optionValue)}
                      className={cn(
                        "relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors",
                        "hover:bg-accent hover:text-accent-foreground",
                        isSelected && "bg-accent text-accent-foreground",
                      )}
                    >
                      <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
                      {optionLabel}
                    </button>
                  )
                })}
              </div>
            )}
          </ScrollArea>
        </div>
      </PopoverContent>
    </Popover>
  )
})
