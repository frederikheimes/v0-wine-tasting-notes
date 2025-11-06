"use client"

import Link from "next/link"
import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Fuse from "fuse.js"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TastingCard } from "@/components/tasting-card"
import { TastingFilters } from "@/components/tasting-filters"
import { getWineTastings, getWineTastingsByCountry, getWineTastingsByWinery } from "@/app/actions/wine-tasting-actions"
import { Plus, Wine, MapPin, Building2 } from "lucide-react"
import type { Filters as FiltersType, FilterKey } from "@/types/types"

type Tastings = any[] | Record<string, any[]>

export default function ClientHomePage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [allTastings, setAllTastings] = useState<any[]>([])
  const [view, setView] = useState<string>(searchParams.get("view") || "all")
  const [filters, setFilters] = useState<FiltersType>({
    search: searchParams.get("search") || "",
    land: searchParams.get("land") || "",
    winery_id: searchParams.get("winery_id") || "",
    rating: searchParams.get("rating") || "",
    weintyp: searchParams.get("weintyp") || "",
    region: searchParams.get("region") || "",
    sorte: searchParams.get("sorte") || "",
  })

  // Alle Tastings laden
  useEffect(() => {
    async function loadTastings() {
      const data = await getWineTastings()
      setAllTastings(data)
    }
    loadTastings()
  }, [])

  // Tab-Wechsel
  const handleTabChange = (newView: string) => {
    setView(newView)
    const params = new URLSearchParams(searchParams.toString())
    params.set("view", newView)
    router.replace(`/?${params.toString()}`)
  }

  // Filter ändern
  const handleFilterChange = (key: FilterKey, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`/?${params.toString()}`)
  }

  // Alle Filter zurücksetzen
  const handleResetFilters = () => {
    setFilters({
      search: "",
      land: "",
      winery_id: "",
      rating: "",
      weintyp: "",
      region: "",
      sorte: "",
    })
    router.push(`/?view=${view}`)
  }

  // Fuzzy Search Setup
  const countries = [...new Set(allTastings.map(t => t.land).filter(Boolean))].sort()
  const wineriesRaw = [...new Set(allTastings.map(t => t.wineries).filter(Boolean))]
  const wineries = wineriesRaw.map((w: any) => ({
    id: w.id,
    name: w.name,
    country: w.country,
    region: w.region,
  }))
  const wineTypes = [...new Set(allTastings.map(t => t.weintyp).filter(Boolean))].sort()
  const regions = [...new Set(allTastings.map(t => t.region).filter(Boolean))].sort()
  const grapeVarieties = [...new Set(allTastings.map(t => t.sorte).filter(Boolean))].sort()

  const fuseCountries = new Fuse(countries, { threshold: 0.4 })
  const filteredCountries = filters.search
    ? fuseCountries.search(filters.search).map(r => r.item)
    : countries

  const fuseWineries = new Fuse(wineries, { keys: ["name"], threshold: 0.4 })
  const filteredWineries = filters.search
    ? fuseWineries.search(filters.search).map(r => r.item)
    : wineries

  return (
    <div className="container mx-auto py-4 sm:py-8 px-4 relative">
      <div className="absolute top-0 left-0 w-32 h-32 border-l-2 border-t-2 border-primary/30 rounded-tl-3xl pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 h-32 border-r-2 border-t-2 border-secondary/30 rounded-tr-3xl pointer-events-none" />

      <Tabs value={view} className="w-full">
        <div className="flex flex-col gap-4 mb-6">
          <TabsList className="grid w-full grid-cols-3 h-auto bg-card/50 backdrop-blur-sm neon-border-cyan">
            <TabsTrigger value="all" onClick={() => handleTabChange("all")} className="flex-col sm:flex-row gap-1 sm:gap-2 py-2 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Wine className="h-4 w-4" />
              <span className="text-xs sm:text-sm font-mono">Alle</span>
            </TabsTrigger>
            <TabsTrigger value="country" onClick={() => handleTabChange("country")} className="flex-col sm:flex-row gap-1 sm:gap-2 py-2 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <MapPin className="h-4 w-4" />
              <span className="text-xs sm:text-sm font-mono">Nach Land</span>
            </TabsTrigger>
            <TabsTrigger value="winery" onClick={() => handleTabChange("winery")} className="flex-col sm:flex-row gap-1 sm:gap-2 py-2 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Building2 className="h-4 w-4" />
              <span className="text-xs sm:text-sm font-mono">Nach Weingut</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="mb-8 flex flex-col gap-4">
          <TastingFilters
            countries={filteredCountries}
            wineries={filteredWineries}
            wineTypes={wineTypes}
            regions={regions}
            grapeVarieties={grapeVarieties}
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
          />
        </div>

        <Suspense fallback={<LoadingSkeleton />}>
          <TastingsList view={view} filters={filters} />
        </Suspense>
      </Tabs>
    </div>
  )
}

// ------------------------------------------------------------
// Tastings List mit Filterlogik inklusive Sternefilter
// ------------------------------------------------------------
function TastingsList({ view, filters }: { view: string; filters: FiltersType }) {
  const [tastings, setTastings] = useState<Tastings | null>(null)

  useEffect(() => {
    async function fetchTastings() {
      setTastings(null) // Loader zurücksetzen

      let data: Tastings = []

      if (view === "country") data = await getWineTastingsByCountry()
      else if (view === "winery") data = await getWineTastingsByWinery()
      else data = await getWineTastings(filters)

      // Filter anwenden, inkl. Sternefilter
      if (Array.isArray(data)) {
        data = data.filter((t: any) => {
          if (filters.search) {
            const search = filters.search.toLowerCase()
            if (
              !t.produkt?.toLowerCase().includes(search) &&
              !t.sorte?.toLowerCase().includes(search) &&
              !t.region?.toLowerCase().includes(search)
            ) return false
          }
          if (filters.land && t.land !== filters.land) return false
          if (filters.winery_id && t.wineries?.id !== filters.winery_id) return false
          if (filters.weintyp && t.weintyp !== filters.weintyp) return false
          if (filters.region && t.region !== filters.region) return false
          if (filters.sorte && t.sorte !== filters.sorte) return false
          if (filters.rating) {
            const ratingInt = parseInt(filters.rating)
            if (Math.round(t.gesamtnote) !== ratingInt) return false
          }
          return true
        })
      } else {
        // Gruppenfilter (country/winery)
        Object.keys(data).forEach(key => {
          data[key] = data[key].filter((t: any) => {
            if (filters.rating) {
              const ratingInt = parseInt(filters.rating)
              if (Math.round(t.gesamtnote) !== ratingInt) return false
            }
            return true
          })
        })
      }

      setTastings(data)
    }

    fetchTastings()
  }, [view, filters])

  if (tastings === null) return <LoadingSkeleton />

  if (
    !tastings ||
    (Array.isArray(tastings) && tastings.length === 0) ||
    (typeof tastings === "object" && Object.keys(tastings).length === 0)
  )
    return (
      <div className="text-center py-12">
        <Wine className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">Keine Verkostungsnotizen gefunden</h3>
        <p className="text-muted-foreground mb-6">Erstellen Sie Ihre erste Verkostungsnotiz</p>
        <Button asChild>
          <Link href="/new">
            <Plus className="h-4 w-4 mr-2" />
            Neue Notiz erstellen
          </Link>
        </Button>
      </div>
    )

  // Grid Layout
  if (Array.isArray(tastings)) {
    return (
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-fr">
        {tastings.map((t: any) => (
          <TastingCard key={t.id} tasting={t} />
        ))}
      </div>
    )
  }

  // Gruppiertes Layout (country/winery)
  return (
    <div className="grid gap-8">
      {Object.entries(tastings).map(([groupName, arr]) => (
        <div key={groupName}>
          <h2 className="text-2xl font-bold mb-4">{groupName}</h2>
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-fr">
            {arr.map((t: any) => (
              <TastingCard key={t.id} tasting={t} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// Loader Skeleton
function LoadingSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-64 bg-muted animate-pulse rounded-lg" />
      ))}
    </div>
  )
}
