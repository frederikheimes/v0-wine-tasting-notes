"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type ComboboxOption = string | { label: string; value: string }

interface ComboboxProps {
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

const ComboboxComponent = ({
  options,
  value,
  onValueChange,
  placeholder = "Auswählen...",
  searchPlaceholder = "Suchen...",
  emptyText = "Keine Ergebnisse gefunden.",
  allowCustom = true,
  onCreateNew,
  disabled = false,
}: ComboboxProps) => {
  const [open, setOpen] = React.useState(false)
  const [searchValue, setSearchValue] = React.useState("")
  const [isCreating, setIsCreating] = React.useState(false)
  const [debouncedSearchValue, setDebouncedSearchValue] = React.useState("")

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchValue(searchValue)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchValue])

  const getOptionLabel = (option: ComboboxOption): string => {
    return typeof option === "string" ? option : option.label
  }

  const getOptionValue = (option: ComboboxOption): string => {
    return typeof option === "string" ? option : option.value
  }

  const getDisplayValue = (): string => {
    if (!value) return placeholder
    const option = options.find((opt) => getOptionValue(opt) === value)
    return option ? getOptionLabel(option) : value
  }

  const filteredOptions = React.useMemo(() => {
    if (!debouncedSearchValue) return options
    const lowerSearch = debouncedSearchValue.toLowerCase()
    return options.filter((option) => {
      const label = getOptionLabel(option)
      return label.toLowerCase().includes(lowerSearch)
    })
  }, [options, debouncedSearchValue])

  const handleSelect = (selectedValue: string) => {
    onValueChange(selectedValue === value ? "" : selectedValue)
    setOpen(false)
    setSearchValue("")
  }

  const handleCreateNew = async () => {
    if (!searchValue || !allowCustom) return

    setIsCreating(true)
    try {
      if (onCreateNew) {
        await onCreateNew(searchValue)
      }
      setOpen(false)
      setSearchValue("")
    } catch (error) {
      console.error("[v0] Error creating new entry:", error)
    } finally {
      setIsCreating(false)
    }
  }

  const searchValueExists = options.some((opt) => {
    const label = getOptionLabel(opt)
    return label.toLowerCase() === searchValue.toLowerCase()
  })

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
        <Command shouldFilter={false}>
          <CommandInput placeholder={searchPlaceholder} value={searchValue} onValueChange={setSearchValue} />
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
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {filteredOptions.map((option, index) => {
                const optionValue = getOptionValue(option)
                const optionLabel = getOptionLabel(option)
                return (
                  <CommandItem
                    key={`${optionValue}-${index}`}
                    value={optionValue}
                    onSelect={() => handleSelect(optionValue)}
                  >
                    <Check className={cn("mr-2 h-4 w-4", value === optionValue ? "opacity-100" : "opacity-0")} />
                    {optionLabel}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export const Combobox = React.memo(ComboboxComponent)
