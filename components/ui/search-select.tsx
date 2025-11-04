"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"

interface SearchSelectProps {
  value: string
  onChange: (value: string) => void
  options: Array<{ label: string; value: string }>
  placeholder?: string
  emptyText?: string
  allowCustom?: boolean
  className?: string
  updateQueryOnEnter?: boolean
}

export const SearchSelect = React.memo(function SearchSelect({
  value,
  onChange,
  options = [],
  placeholder = "Suchen...",
  emptyText = "Keine Ergebnisse",
  allowCustom = false,
  className,
  updateQueryOnEnter = false,
}: SearchSelectProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = React.useState(false)
  const [searchTerm, setSearchTerm] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState(searchTerm)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  // Debounce
  React.useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchTerm), 150)
    return () => clearTimeout(handler)
  }, [searchTerm])

  const filteredOptions = React.useMemo(() => {
    if (!debouncedSearch) return options
    const term = debouncedSearch.toLowerCase()
    return options.filter((opt) => (opt.label || "").toLowerCase().includes(term))
  }, [options, debouncedSearch])

  const selectedLabel = React.useMemo(() => {
    const selected = options.find((opt) => opt.value === value)
    return selected?.label || value || placeholder
  }, [options, value, placeholder])

  // Klick außerhalb
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSelect = React.useCallback(
    (optionValue: string) => {
      onChange(optionValue)
      setIsOpen(false)
      setSearchTerm("")
    },
    [onChange]
  )

  const handleCustomValue = React.useCallback(() => {
    if (allowCustom && searchTerm.trim()) {
      onChange(searchTerm.trim())
      setIsOpen(false)
      setSearchTerm("")
    }
  }, [allowCustom, searchTerm, onChange])

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault()
        e.stopPropagation()

        if (allowCustom && searchTerm.trim() && filteredOptions.length === 0) {
          handleCustomValue()
        } else if (filteredOptions.length > 0) {
          handleSelect(filteredOptions[0].value)
        }

        if (updateQueryOnEnter) {
          const params = new URLSearchParams(window.location.search)
          params.set("search", searchTerm)
          router.push(`?${params.toString()}`, { scroll: false })
        }
      } else if (e.key === "Escape") {
        e.preventDefault()
        e.stopPropagation()
        setIsOpen(false)
      }
    },
    [allowCustom, searchTerm, filteredOptions, handleCustomValue, handleSelect, updateQueryOnEnter, router]
  )

  const handleInputChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }, [])

  const handleButtonClick = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsOpen(!isOpen)
      if (!isOpen) setTimeout(() => inputRef.current?.focus(), 0)
    },
    [isOpen]
  )

  const handleOptionClick = React.useCallback(
    (e: React.MouseEvent, optionValue: string) => {
      e.preventDefault()
      e.stopPropagation()
      handleSelect(optionValue)
    },
    [handleSelect]
  )

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={handleButtonClick}
        className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className={cn(!value && "text-muted-foreground")}>{selectedLabel}</span>
        <svg
          className={cn("h-4 w-4 opacity-50 transition-transform", isOpen && "rotate-180")}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md">
          <div className="border-b p-2">
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
            />
          </div>
          <div className="max-h-[300px] overflow-y-auto p-1">
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                {emptyText}
                {allowCustom && searchTerm.trim() && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      handleCustomValue()
                    }}
                    className="mt-2 block w-full rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground hover:bg-primary/90"
                  >
                    "{searchTerm}" hinzufügen
                  </button>
                )}
              </div>
            ) : (
              filteredOptions.map((option, idx) => (
                <button
                  key={option.value || idx}
                  type="button"
                  onClick={(e) => handleOptionClick(e, option.value)}
                  className={cn(
                    "relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground",
                    value === option.value && "bg-accent"
                  )}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === option.value ? "opacity-100" : "opacity-0")} />
                  {option.label || option.value}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
})
