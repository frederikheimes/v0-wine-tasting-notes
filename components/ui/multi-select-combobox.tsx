"use client"

import * as React from "react"
import { Check, ChevronsUpDown, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"

interface MultiSelectComboboxProps {
  options: string[]
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
}

export function MultiSelectCombobox({
  options,
  value,
  onValueChange,
  placeholder = "Attribute auswählen...",
  searchPlaceholder = "Suchen...",
  emptyText = "Keine Attribute gefunden.",
}: MultiSelectComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [searchValue, setSearchValue] = React.useState("")
  const [customInput, setCustomInput] = React.useState("")

  // Parse the comma-separated value string into an array
  const selectedValues = React.useMemo(() => {
    if (!value) return []
    return value
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean)
  }, [value])

  // Filter options based on search
  const filteredOptions = React.useMemo(() => {
    if (!searchValue) return options
    return options.filter((option) => option.toLowerCase().includes(searchValue.toLowerCase()))
  }, [options, searchValue])

  const handleSelect = (selectedOption: string) => {
    const newValues = selectedValues.includes(selectedOption)
      ? selectedValues.filter((v) => v !== selectedOption)
      : [...selectedValues, selectedOption]

    onValueChange(newValues.join(", "))
  }

  const handleRemove = (valueToRemove: string) => {
    const newValues = selectedValues.filter((v) => v !== valueToRemove)
    onValueChange(newValues.join(", "))
  }

  const handleAddCustom = () => {
    if (!customInput.trim()) return

    const newValues = [...selectedValues, customInput.trim()]
    onValueChange(newValues.join(", "))
    setCustomInput("")
  }

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between bg-transparent"
          >
            {selectedValues.length > 0 ? `${selectedValues.length} ausgewählt` : placeholder}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder={searchPlaceholder} value={searchValue} onValueChange={setSearchValue} />
            <CommandList>
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {filteredOptions.map((option, index) => (
                  <CommandItem key={`${option}-${index}`} value={option} onSelect={() => handleSelect(option)}>
                    <Check
                      className={cn("mr-2 h-4 w-4", selectedValues.includes(option) ? "opacity-100" : "opacity-0")}
                    />
                    {option}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Selected values as badges */}
      {selectedValues.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedValues.map((val) => (
            <Badge key={val} variant="secondary" className="gap-1">
              {val}
              <button type="button" onClick={() => handleRemove(val)} className="ml-1 rounded-full hover:bg-muted">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Custom input field */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Eigenes Attribut hinzufügen..."
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              handleAddCustom()
            }
          }}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        />
        <Button type="button" size="sm" onClick={handleAddCustom} disabled={!customInput.trim()}>
          Hinzufügen
        </Button>
      </div>
    </div>
  )
}
