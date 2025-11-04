"use client"

import { useState } from "react"
import Fuse from "fuse.js"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, X, ChevronDown, ChevronUp } from "lucide-react"
import { Filters, FilterKey } from "@/types/types"

interface TastingFiltersProps {
  countries: string[]
  wineries: Array<{ id: string; name: string; country: string | null; region: string | null }>
  wineTypes: string[]
  regions: string[]
  grapeVarieties: string[]
  filters: Filters
  onFilterChange: (key: FilterKey, value: string) => void
}

export function TastingFilters({
  countries,
  wineries,
  wineTypes,
  regions,
  grapeVarieties,
  filters,
  onFilterChange,
}: TastingFiltersProps) {
  const [isCollapsed, setIsCollapsed] = useState(true)

  const handleChange = (key: FilterKey, value: string) => {
    if (value === "all") value = ""
    onFilterChange(key, value)
  }

  const clearFilters = () => {
    (Object.keys(filters) as FilterKey[]).forEach((key) => onFilterChange(key, ""))
  }

  const hasActiveFilters = Object.values(filters).some(Boolean)

  // Fuzzy Search für Länder und Weingüter
  const fuseCountries = new Fuse(countries, { threshold: 0.4 })
  const filteredCountries = filters.search
    ? fuseCountries.search(filters.search).map(r => r.item)
    : countries

  const fuseWineries = new Fuse(wineries, { keys: ["name"], threshold: 0.4 })
  const filteredWineries = filters.search
    ? fuseWineries.search(filters.search).map(r => r.item)
    : wineries

  return (
    <div className="space-y-4 p-4 sm:p-6 bg-muted/50 rounded-lg border border-primary/20">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center gap-2 font-mono text-sm sm:text-base hover:bg-transparent p-0 h-auto"
        >
          <h3 className="font-semibold text-base sm:text-lg">FILTER & SUCHE</h3>
          {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </Button>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 text-xs sm:text-sm">
            <X className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
            Zurücksetzen
          </Button>
        )}
      </div>

      {!isCollapsed && (
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {/* Suche */}
          <div className="space-y-2">
            <Label htmlFor="search" className="text-xs sm:text-sm">Suche</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Produkt, Sorte, Region..."
                value={filters.search}
                onChange={(e) => handleChange("search", e.target.value)}
                className="pl-8 sm:pl-9 text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Länder */}
          <div className="space-y-2">
            <Label htmlFor="country" className="text-xs sm:text-sm">Land</Label>
            <Select value={filters.land || "all"} onValueChange={(value) => handleChange("land", value)}>
              <SelectTrigger id="country" className="text-xs sm:text-sm">
                <SelectValue placeholder="Alle Länder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Länder</SelectItem>
                {filteredCountries.map((country) => <SelectItem key={country} value={country}>{country}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Weingüter */}
          <div className="space-y-2">
            <Label htmlFor="winery" className="text-xs sm:text-sm">Weingut</Label>
            <Select value={filters.winery_id || "all"} onValueChange={(value) => handleChange("winery_id", value)}>
              <SelectTrigger id="winery" className="text-xs sm:text-sm">
                <SelectValue placeholder="Alle Weingüter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Weingüter</SelectItem>
                {filteredWineries.map((w) => (
                  <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Weintyp */}
          <div className="space-y-2">
            <Label htmlFor="weintyp" className="text-xs sm:text-sm">Weintyp</Label>
            <Select value={filters.weintyp || "all"} onValueChange={(value) => handleChange("weintyp", value)}>
              <SelectTrigger id="weintyp" className="text-xs sm:text-sm">
                <SelectValue placeholder="Alle Weintypen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Weintypen</SelectItem>
                {wineTypes.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Region */}
          <div className="space-y-2">
            <Label htmlFor="region" className="text-xs sm:text-sm">Region</Label>
            <Select value={filters.region || "all"} onValueChange={(value) => handleChange("region", value)}>
              <SelectTrigger id="region" className="text-xs sm:text-sm">
                <SelectValue placeholder="Alle Regionen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Regionen</SelectItem>
                {regions.map((region) => <SelectItem key={region} value={region}>{region}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Rebsorte */}
          <div className="space-y-2">
            <Label htmlFor="sorte" className="text-xs sm:text-sm">Rebsorte</Label>
            <Select value={filters.sorte || "all"} onValueChange={(value) => handleChange("sorte", value)}>
              <SelectTrigger id="sorte" className="text-xs sm:text-sm">
                <SelectValue placeholder="Alle Rebsorten" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Rebsorten</SelectItem>
                {grapeVarieties.map((variety) => <SelectItem key={variety} value={variety}>{variety}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Bewertung */}
          <div className="space-y-2">
            <Label htmlFor="rating" className="text-xs sm:text-sm">Bewertung</Label>
            <Select value={filters.rating || "all"} onValueChange={(value) => handleChange("rating", value)}>
              <SelectTrigger id="rating" className="text-xs sm:text-sm">
                <SelectValue placeholder="Alle Bewertungen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Bewertungen</SelectItem>
                <SelectItem value="5">5 ★ - Hervorragend</SelectItem>
                <SelectItem value="4">4 ★ - Gut</SelectItem>
                <SelectItem value="3">3 ★ - Befriedigend</SelectItem>
                <SelectItem value="2">2 ★ - Ausreichend</SelectItem>
                <SelectItem value="1">1 ★ - Mangelhaft</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  )
}
