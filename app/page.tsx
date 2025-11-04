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

type FilterKey = "search" | "land" | "winery_id" | "rating" | "weintyp" | "region" | "sorte"
type Filters = { [K in FilterKey]: string }

export default function HomePage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [allTastings, setAllTastings] = useState<any[]>([])
  const [view, setView] = useState<string>(searchParams.get("view") || "all")
  const [filters, setFilters] = useState<Filters>({
    search: searchParams.get("search") || "",
    land: searchParams.get("land") || "",
    winery_id: searchParams.get("winery_id") || "",
    rating: searchParams.get("rating") || "",
    weintyp: searchParams.get("weintyp") || "",
    region: searchParams.get("region") || "",
    sorte: searchParams.get("sorte") || "",
  })

  // Lade alle Tastings für Filteroptionen
  useEffect(() => {
    async function loadTastings() {
      const data = await getWineTastings()
      setAllTastings(data)
    }
    loadTastings()
  }, [])

  const handleTabChange = (newView: string) => {
    setView(newView)
    const params = new URLSearchParams(searchParams.toString())
    params.set("view", newView)
    router.replace(`/?${params.toString()}`)
  }

  const handleFilterChange = (key: FilterKey, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`/?${params.toString()}`)
  }

  // Fuzzy Search Setup
  const countries = [...new Set(allTastings.map((t) => t.land).filter(Boolean))].sort()
  const wineriesRaw = [...new Set(allTastings.map((t) => t.wineries).filter(Boolean))]
  const wineries = wineriesRaw.map((w: any) => ({
    id: w.id,
    name: w.name,
    country: w.country,
    region: w.region,
  }))
  const wineTypes = [...new Set(allTastings.map((t) => t.weintyp).filter(Boolean))].sort()
  const regions = [...new Set(allTastings.map((t) => t.region).filter(Boolean))].sort()
  const grapeVarieties = [...new Set(allTastings.map((t) => t.sorte).filter(Boolean))].sort()

  // Fuzzy Search Funktion für Länder
  const fuseCountries = new Fuse(countries, { threshold: 0.4 })
  const filteredCountries = filters.search
    ? fuseCountries.search(filters.search).map((r) => r.item)
    : countries

  // Fuzzy Search Funktion für Weingüter
  const fuseWineries = new Fuse(wineries, { keys: ["name"], threshold: 0.4 })
  const filteredWineries = filters.search
    ? fuseWineries.search(filters.search).map((r) => r.item)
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
          />
        </div>

        <Suspense fallback={<LoadingSkeleton />}>
          <TastingsList view={view} filters={filters} />
        </Suspense>
      </Tabs>
    </div>
  )
}

function TastingsList({ view, filters }: { view: string; filters: any }) {
  const [tastings, setTastings] = useState<any[]>([])

  useEffect(() => {
    async function fetchTastings() {
      let data = []
      if (view === "country") data = await getWineTastingsByCountry()
      else if (view === "winery") data = await getWineTastingsByWinery()
      else
        data = await getWineTastings({
          search: filters.search,
          land: filters.land,
          lieferant: filters.winery_id,
          rating: filters.rating,
          weintyp: filters.weintyp,
          region: filters.region,
          sorte: filters.sorte,
        })
      setTastings(data)
    }
    fetchTastings()
  }, [view, filters])

  if (!tastings || tastings.length === 0)
    return (
      <div className="text-center py-12">
        <Wine className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">Keine Verkostungsnotizen gefunden</h3>
        <p className="text-muted-foreground mb-6">
          {filters.search ? "Versuchen Sie andere Suchkriterien" : "Erstellen Sie Ihre erste Verkostungsnotiz"}
        </p>
        <Button asChild>
          <Link href="/new">
            <Plus className="h-4 w-4 mr-2" />
            Neue Notiz erstellen
          </Link>
        </Button>
      </div>
    )

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.isArray(tastings)
        ? tastings.map((t: any) => <TastingCard key={t.id} tasting={t} />)
        : Object.entries(tastings).map(([key, arr]) => (
            <div key={key}>
              <h2 className="text-2xl font-bold mb-4">{key}</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {arr.map((t: any) => (
                  <TastingCard key={t.id} tasting={t} />
                ))}
              </div>
            </div>
          ))}
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-64 bg-muted animate-pulse rounded-lg" />
      ))}
    </div>
  )
}
