"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SearchSelect } from "@/components/ui/search-select"
import { WineryFormDialog } from "@/components/winery-form-dialog"
import { MultiSelectCombobox } from "@/components/ui/multi-select-combobox"
import { StarRating } from "@/components/ui/star-rating"
import {
  createWineTasting,
  getPredefinedWineries,
  createReviewer,
  getPredefinedCountries,
  getPredefinedRegions,
  getPredefinedGrapeVarieties,
  createGrapeVariety,
  getPredefinedWineTypes,
  createWineType,
  getPredefinedQualityLevels,
  createQualityLevel,
  getPredefinedReviewers,
} from "@/app/actions/wine-tasting-actions"
import { Loader2, Wine, Plus, Star } from "lucide-react"
import type { WineTastingInsert, WineTasting } from "@/types/wine-tasting"
import { toast } from "sonner"
import { APPEARANCE_ATTRIBUTES, AROMA_ATTRIBUTES, TASTE_ATTRIBUTES } from "@/lib/tasting-attributes"
import { WINE_TYPES, QUALITY_LEVELS, ALL_QUALITY_LEVELS, GRAPE_VARIETIES } from "@/lib/wine-data"

interface WineTastingFormProps {
  wineries?: Array<{
    id: string
    name: string
    country_id: string | null
    region: string | null
    special_features: string | null
    description: string | null
    countries?: { id: string; name: string } | null
  }>
  reviewers?: Array<{ id: string; name: string }>
  initialData?: WineTasting
  onSubmit?: (data: WineTastingInsert) => Promise<void>
  isPending?: boolean
}

export function WineTastingForm({
  wineries = [],
  reviewers = [],
  initialData,
  onSubmit,
  isPending = false,
}: WineTastingFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [availableWineries, setAvailableWineries] = useState(() => {
    const uniqueWineries = Array.from(new Map(wineries.map((w) => [w.id, w])).values())
    return uniqueWineries
  })
  const [availableReviewers, setAvailableReviewers] = useState<Array<{ id: string; name: string }>>(() => {
    const uniqueReviewers = Array.from(new Map(reviewers.map((r) => [r.id, r])).values())
    return uniqueReviewers
  })
  const [availableCountries, setAvailableCountries] = useState<Array<{ label: string; value: string }>>([])
  const [availableRegions, setAvailableRegions] = useState<string[]>([])
  const [availableGrapeVarieties, setAvailableGrapeVarieties] = useState<string[]>([])
  const [availableWineTypes, setAvailableWineTypes] = useState<string[]>([])
  const [availableQualityLevels, setAvailableQualityLevels] = useState<string[]>([])
  const [showWineryDialog, setShowWineryDialog] = useState(false)
  const [formData, setFormData] = useState<WineTastingInsert>({
    winery_id: initialData?.winery_id || null,
    region: initialData?.region || null,
    land: initialData?.land || null,
    besonderheiten: initialData?.besonderheiten || null,
    erscheinungsbild: initialData?.erscheinungsbild || null,
    geruchsbild: initialData?.geruchsbild || null,
    geschmacksbild: initialData?.geschmacksbild || null,
    produkt: initialData?.produkt || null,
    jahrgang: initialData?.jahrgang || null,
    sorte: initialData?.sorte || null,
    weintyp: initialData?.weintyp || null,
    qualitaetsstufe: initialData?.qualitaetsstufe || null,
    fuellmenge: initialData?.fuellmenge || 750,
    versiegelung: initialData?.versiegelung || null,
    korken: initialData?.korken || null,
    allgemeine_bewertung: initialData?.allgemeine_bewertung || null,
    notiz: initialData?.notiz || null,
    reviewer_id: initialData?.reviewer_id || null,
    rating_farbe: initialData?.rating_farbe || null,
    rating_klarheit: initialData?.rating_klarheit || null,
    rating_perllage: initialData?.rating_perllage || null,
    rating_mundgefuehl: initialData?.rating_mundgefuehl || null,
    rating_duft_klarheit: initialData?.rating_duft_klarheit || null,
    rating_duft_aroma: initialData?.rating_duft_aroma || null,
    rating_geschmack_reintoenigk: initialData?.rating_geschmack_reintoenigk || null,
    rating_geschmack_abstimmung: initialData?.rating_geschmack_abstimmung || null,
    rating_geschmack_koerper: initialData?.rating_geschmack_koerper || null,
    rating_geschmack_nachhalt: initialData?.rating_geschmack_nachhalt || null,
    gesamtnote: initialData?.gesamtnote || null,
  })

  const selectedWinery = availableWineries.find((w) => w.id === formData.winery_id)

  useEffect(() => {
    if (wineries.length > 0) {
      const uniqueWineries = Array.from(new Map(wineries.map((w) => [w.id, w])).values())
      setAvailableWineries(uniqueWineries)
    }
  }, [wineries])

  useEffect(() => {
    if (reviewers.length > 0) {
      const uniqueReviewers = Array.from(new Map(reviewers.map((r) => [r.id, r])).values())
      setAvailableReviewers(uniqueReviewers)
    }
  }, [reviewers])

  useEffect(() => {
    async function loadStaticData() {
      try {
        // Load all static data in parallel
        const [countries, grapeVarieties, wineTypes] = await Promise.all([
          getPredefinedCountries(),
          getPredefinedGrapeVarieties(),
          getPredefinedWineTypes(),
        ])

        setAvailableCountries(countries.map((c: any) => ({ label: c.name, value: c.name })))

        const allVarieties = [...new Set([...grapeVarieties, ...GRAPE_VARIETIES])].sort()
        setAvailableGrapeVarieties(allVarieties)

        const allTypes = [...new Set([...wineTypes, ...WINE_TYPES])].sort()
        setAvailableWineTypes(allTypes)
      } catch (error) {
        console.error("[v0] Error loading static data:", error)
      }
    }

    loadStaticData()
  }, []) // Only run once on mount

  useEffect(() => {
    async function loadRegions() {
      if (formData.land) {
        try {
          const regions = await getPredefinedRegions(formData.land)
          setAvailableRegions(regions.map((r: any) => r.name))
        } catch (error) {
          console.error("[v0] Error loading regions:", error)
          setAvailableRegions([])
        }
      } else {
        setAvailableRegions([])
      }
    }
    loadRegions()
  }, [formData.land])

  useEffect(() => {
    async function loadQualityLevels() {
      try {
        const dbLevels = await getPredefinedQualityLevels(formData.land || undefined)
        let hardcodedLevels = ALL_QUALITY_LEVELS
        if (formData.land && QUALITY_LEVELS[formData.land as keyof typeof QUALITY_LEVELS]) {
          hardcodedLevels = QUALITY_LEVELS[formData.land as keyof typeof QUALITY_LEVELS]
        }
        const allLevels = [...new Set([...dbLevels, ...hardcodedLevels])].sort()
        setAvailableQualityLevels(allLevels)
      } catch (error) {
        console.error("[v0] Error loading quality levels:", error)
        setAvailableQualityLevels(ALL_QUALITY_LEVELS)
      }
    }
    loadQualityLevels()
  }, [formData.land])

  useEffect(() => {
    async function loadWineriesAndReviewers() {
      try {
        if (availableWineries.length === 0) {
          const wineriesData = await getPredefinedWineries()
          const uniqueWineries = Array.from(new Map(wineriesData.map((w: any) => [w.id, w])).values())
          setAvailableWineries(uniqueWineries)
        }
        if (availableReviewers.length === 0) {
          const reviewersData = await getPredefinedReviewers()
          const uniqueReviewers = Array.from(new Map(reviewersData.map((r: any) => [r.id, r])).values())
          setAvailableReviewers(uniqueReviewers)
        }
      } catch (error) {
        console.error("[v0] Error loading wineries and reviewers:", error)
      }
    }
    loadWineriesAndReviewers()
  }, []) // Only run once on mount

  useEffect(() => {
    const ratings = [
      formData.rating_farbe,
      formData.rating_klarheit,
      formData.rating_perllage,
      formData.rating_mundgefuehl,
      formData.rating_duft_klarheit,
      formData.rating_duft_aroma,
      formData.rating_geschmack_reintoenigk,
      formData.rating_geschmack_abstimmung,
      formData.rating_geschmack_koerper,
      formData.rating_geschmack_nachhalt,
    ].filter((r) => r !== null) as number[]

    if (ratings.length > 0) {
      const average = ratings.reduce((sum, r) => sum + r, 0) / ratings.length
      setFormData((prev) => ({ ...prev, gesamtnote: Number(average.toFixed(2)) }))
    } else {
      setFormData((prev) => ({ ...prev, gesamtnote: null }))
    }
  }, [
    formData.rating_farbe,
    formData.rating_klarheit,
    formData.rating_perllage,
    formData.rating_mundgefuehl,
    formData.rating_duft_klarheit,
    formData.rating_duft_aroma,
    formData.rating_geschmack_reintoenigk,
    formData.rating_geschmack_abstimmung,
    formData.rating_geschmack_koerper,
    formData.rating_geschmack_nachhalt,
  ])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (onSubmit) {
      await onSubmit(formData)
      return
    }

    setIsSubmitting(true)

    try {
      await createWineTasting(formData)
      toast.success("Verkostungsnotiz erfolgreich gespeichert!")
      router.push("/")
      router.refresh()
    } catch (error) {
      console.error("[v0] Error submitting form:", error)
      toast.error("Fehler beim Speichern der Verkostungsnotiz")
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateField = (field: keyof WineTastingInsert, value: string | number | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleCreateReviewer = async (reviewerName: string) => {
    try {
      const newReviewer = await createReviewer(reviewerName)
      setAvailableReviewers((prev) => [...prev, newReviewer].sort((a, b) => a.name.localeCompare(b.name)))
      toast.success(`Bewerter "${reviewerName}" wurde hinzugefügt!`)
    } catch (error) {
      console.error("[v0] Error creating reviewer:", error)
      toast.error("Fehler beim Erstellen des Bewerters")
      throw error
    }
  }

  const handleWinerySuccess = async () => {
    const updatedWineries = await getPredefinedWineries()
    const uniqueWineries = Array.from(new Map(updatedWineries.map((w: any) => [w.id, w])).values())
    setAvailableWineries(uniqueWineries)
  }

  const currentYear = new Date().getFullYear()
  const vintageYears = Array.from({ length: 101 }, (_, i) => (currentYear - i).toString())

  const disabled = isPending || isSubmitting

  const initialWineryName = initialData?.winery_id
    ? wineries.find((w) => w.id === initialData.winery_id)?.name
    : undefined
  const initialReviewerName = initialData?.reviewer_id
    ? reviewers.find((r) => r.id === initialData.reviewer_id)?.name
    : undefined

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Wine className="h-4 w-4 sm:h-5 sm:w-5" />
              Weingut & Herkunft
            </CardTitle>
            <CardDescription className="text-sm">
              Wählen Sie das Weingut aus - Land, Region und Besonderheiten werden automatisch übernommen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="winery" className="text-sm">
                Weingut *
              </Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 min-w-0">
                  <SearchSelect
                    options={availableWineries.map((w) => ({ label: w.name, value: w.id }))}
                    value={formData.winery_id || ""}
                    onChange={(value) => updateField("winery_id", value)}
                    placeholder="Weingut suchen..."
                    emptyText="Kein Weingut gefunden."
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setShowWineryDialog(true)}
                  title="Neues Weingut anlegen"
                  className="shrink-0"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {selectedWinery && (
              <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
                <div className="text-sm">
                  <span className="font-medium">Land:</span> {selectedWinery.countries?.name || "Nicht angegeben"}
                </div>
                {selectedWinery.region && (
                  <div className="text-sm">
                    <span className="font-medium">Region:</span> {selectedWinery.region}
                  </div>
                )}
                {selectedWinery.special_features && (
                  <div className="text-sm">
                    <span className="font-medium">Besonderheiten/USP:</span> {selectedWinery.special_features}
                  </div>
                )}
                {selectedWinery.description && (
                  <div className="text-sm">
                    <span className="font-medium">Beschreibung:</span> {selectedWinery.description}
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="land" className="text-sm">
                  Land (überschreibbar)
                </Label>
                <SearchSelect
                  options={availableCountries}
                  value={formData.land || ""}
                  onChange={(value) => {
                    updateField("land", value)
                    if (!availableCountries.find((c) => c.value === value)) {
                      toast.success(`Land "${value}" wurde hinzugefügt!`)
                    }
                  }}
                  placeholder="Land suchen..."
                  emptyText="Kein Land gefunden."
                  allowCustom={true}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="region" className="text-sm">
                  Region (überschreibbar)
                </Label>
                <SearchSelect
                  options={availableRegions.map((r) => ({ label: r, value: r }))}
                  value={formData.region || ""}
                  onChange={(value) => {
                    updateField("region", value)
                    if (!availableRegions.includes(value)) {
                      toast.success(`Region "${value}" wurde hinzugefügt!`)
                    }
                  }}
                  placeholder="Region suchen..."
                  emptyText="Keine Region gefunden."
                  allowCustom={true}
                />
                {!formData.land && (
                  <p className="text-xs text-muted-foreground">Bitte wählen Sie zuerst ein Land aus</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="besonderheiten" className="text-sm">
                Besonderheiten/USP (überschreibbar)
              </Label>
              <Textarea
                id="besonderheiten"
                placeholder="Terroir, Weingut, Winemaker, Auszeichnungen etc."
                value={formData.besonderheiten || ""}
                onChange={(e) => updateField("besonderheiten", e.target.value || null)}
                rows={3}
                className="text-sm"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Produkt Details</CardTitle>
            <CardDescription className="text-sm">Informationen über den Wein</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="produkt" className="text-sm">
                  Produkt
                </Label>
                <Input
                  id="produkt"
                  placeholder="Name des Weins"
                  value={formData.produkt || ""}
                  onChange={(e) => updateField("produkt", e.target.value || null)}
                  className="text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jahrgang" className="text-sm">
                  Jahrgang
                </Label>
                <Select value={formData.jahrgang || ""} onValueChange={(value) => updateField("jahrgang", value)}>
                  <SelectTrigger id="jahrgang" className="text-sm">
                    <SelectValue placeholder="Jahr wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {vintageYears.map((year) => (
                      <SelectItem key={year} value={year} className="text-sm">
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sorte" className="text-sm">
                  Sorte
                </Label>
                <SearchSelect
                  options={availableGrapeVarieties.map((v) => ({ label: v, value: v }))}
                  value={formData.sorte || ""}
                  onChange={async (value) => {
                    if (!availableGrapeVarieties.includes(value)) {
                      await createGrapeVariety(value)
                      setAvailableGrapeVarieties((prev) => [...prev, value].sort())
                      toast.success(`Rebsorte "${value}" wurde hinzugefügt!`)
                    }
                    updateField("sorte", value)
                  }}
                  placeholder="Rebsorte suchen..."
                  emptyText="Keine Rebsorte gefunden."
                  allowCustom={true}
                />
              </div>
            </div>

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="weintyp" className="text-sm">
                  Weintyp
                </Label>
                <SearchSelect
                  options={availableWineTypes.map((t) => ({ label: t, value: t }))}
                  value={formData.weintyp || ""}
                  onChange={async (value) => {
                    if (!availableWineTypes.includes(value)) {
                      await createWineType(value)
                      setAvailableWineTypes((prev) => [...prev, value].sort())
                      toast.success(`Weintyp "${value}" wurde hinzugefügt!`)
                    }
                    updateField("weintyp", value)
                  }}
                  placeholder="Weintyp suchen..."
                  emptyText="Kein Weintyp gefunden."
                  allowCustom={true}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="qualitaetsstufe" className="text-sm">
                  Qualitätsstufe
                </Label>
                <SearchSelect
                  options={availableQualityLevels.map((q) => ({ label: q, value: q }))}
                  value={formData.qualitaetsstufe || ""}
                  onChange={async (value) => {
                    if (!availableQualityLevels.includes(value)) {
                      await createQualityLevel(value, formData.land || undefined)
                      setAvailableQualityLevels((prev) => [...prev, value].sort())
                      toast.success(`Qualitätsstufe "${value}" wurde hinzugefügt!`)
                    }
                    updateField("qualitaetsstufe", value)
                  }}
                  placeholder="Qualitätsstufe suchen..."
                  emptyText="Keine Qualitätsstufe gefunden."
                  allowCustom={true}
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div className="font-medium text-sm">Beschaffenheit</div>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="fuellmenge" className="text-sm">
                    Füllmenge (ml)
                  </Label>
                  <Input
                    id="fuellmenge"
                    type="number"
                    placeholder="750"
                    value={formData.fuellmenge || ""}
                    onChange={(e) => updateField("fuellmenge", e.target.value ? Number.parseInt(e.target.value) : null)}
                    className="text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="versiegelung" className="text-sm">
                    Ware
                  </Label>
                  <Select
                    value={formData.versiegelung || ""}
                    onValueChange={(value) => updateField("versiegelung", value)}
                  >
                    <SelectTrigger id="versiegelung" className="text-sm">
                      <SelectValue placeholder="Auswählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tanksample" className="text-sm">
                        Tanksample
                      </SelectItem>
                      <SelectItem value="Originalware" className="text-sm">
                        Originalware
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="korken" className="text-sm">
                    Korken
                  </Label>
                  <Select value={formData.korken || ""} onValueChange={(value) => updateField("korken", value)}>
                    <SelectTrigger id="korken" className="text-sm">
                      <SelectValue placeholder="Auswählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Kunststoff" className="text-sm">
                        Kunststoff
                      </SelectItem>
                      <SelectItem value="Kork" className="text-sm">
                        Kork
                      </SelectItem>
                      <SelectItem value="Schraubverschluss" className="text-sm">
                        Schraubverschluss
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Star className="h-4 w-4 sm:h-5 sm:w-5" />
              Detaillierte Bewertung (1-5 Sterne)
            </CardTitle>
            <CardDescription className="text-sm">
              Bewerten Sie einzelne Aspekte - die Gesamtnote wird automatisch berechnet
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="font-medium text-sm">Aussehen & Farbe</div>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="rating_farbe" className="text-sm">
                    Farbe
                  </Label>
                  <StarRating
                    value={formData.rating_farbe}
                    onChange={(value) => updateField("rating_farbe", value)}
                    disabled={disabled}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rating_klarheit" className="text-sm">
                    Klarheit
                  </Label>
                  <StarRating
                    value={formData.rating_klarheit}
                    onChange={(value) => updateField("rating_klarheit", value)}
                    disabled={disabled}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rating_perllage" className="text-sm">
                    Perllage
                  </Label>
                  <StarRating
                    value={formData.rating_perllage}
                    onChange={(value) => updateField("rating_perllage", value)}
                    disabled={disabled}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="font-medium text-sm">Konsistenz & Haptik</div>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="rating_mundgefuehl" className="text-sm">
                    Mundgefühl
                  </Label>
                  <StarRating
                    value={formData.rating_mundgefuehl}
                    onChange={(value) => updateField("rating_mundgefuehl", value)}
                    disabled={disabled}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="font-medium text-sm">Duft</div>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="rating_duft_klarheit" className="text-sm">
                    Klarheit
                  </Label>
                  <StarRating
                    value={formData.rating_duft_klarheit}
                    onChange={(value) => updateField("rating_duft_klarheit", value)}
                    disabled={disabled}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rating_duft_aroma" className="text-sm">
                    Aroma
                  </Label>
                  <StarRating
                    value={formData.rating_duft_aroma}
                    onChange={(value) => updateField("rating_duft_aroma", value)}
                    disabled={disabled}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="font-medium text-sm">Geschmack</div>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="rating_geschmack_reintoenigk" className="text-sm">
                    Reintönigkeit
                  </Label>
                  <StarRating
                    value={formData.rating_geschmack_reintoenigk}
                    onChange={(value) => updateField("rating_geschmack_reintoenigk", value)}
                    disabled={disabled}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rating_geschmack_abstimmung" className="text-sm">
                    Abstimmung
                  </Label>
                  <StarRating
                    value={formData.rating_geschmack_abstimmung}
                    onChange={(value) => updateField("rating_geschmack_abstimmung", value)}
                    disabled={disabled}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rating_geschmack_koerper" className="text-sm">
                    Körper
                  </Label>
                  <StarRating
                    value={formData.rating_geschmack_koerper}
                    onChange={(value) => updateField("rating_geschmack_koerper", value)}
                    disabled={disabled}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rating_geschmack_nachhalt" className="text-sm">
                    Nachhaltigkeit
                  </Label>
                  <StarRating
                    value={formData.rating_geschmack_nachhalt}
                    onChange={(value) => updateField("rating_geschmack_nachhalt", value)}
                    disabled={disabled}
                  />
                </div>
              </div>
            </div>

            {formData.gesamtnote !== null && (
              <div className="rounded-lg border bg-primary/5 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">Gesamtnote (automatisch berechnet):</span>
                  <div className="flex items-center gap-2">
                    <StarRating value={Math.round(formData.gesamtnote)} onChange={() => {}} disabled max={5} />
                    <span className="text-lg font-bold text-primary">{formData.gesamtnote.toFixed(1)}/5</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Verkostungsnotizen</CardTitle>
            <CardDescription className="text-sm">
              Ihre sensorischen Eindrücke - wählen Sie Attribute aus oder geben Sie eigene ein
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="erscheinungsbild" className="text-sm">
                Erscheinungsbild
              </Label>
              <MultiSelectCombobox
                options={APPEARANCE_ATTRIBUTES}
                value={formData.erscheinungsbild || ""}
                onValueChange={(value) => updateField("erscheinungsbild", value)}
                placeholder="Attribute auswählen..."
                searchPlaceholder="Attribute suchen..."
                emptyText="Kein Attribut gefunden."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="geruchsbild" className="text-sm">
                Geruchsbild
              </Label>
              <MultiSelectCombobox
                options={AROMA_ATTRIBUTES}
                value={formData.geruchsbild || ""}
                onValueChange={(value) => updateField("geruchsbild", value)}
                placeholder="Attribute auswählen..."
                searchPlaceholder="Attribute suchen..."
                emptyText="Kein Attribut gefunden."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="geschmacksbild" className="text-sm">
                Geschmacksbild
              </Label>
              <MultiSelectCombobox
                options={TASTE_ATTRIBUTES}
                value={formData.geschmacksbild || ""}
                onValueChange={(value) => updateField("geschmacksbild", value)}
                placeholder="Attribute auswählen..."
                searchPlaceholder="Attribute suchen..."
                emptyText="Kein Attribut gefunden."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Bewerter & Notizen</CardTitle>
            <CardDescription className="text-sm">Zusätzliche Informationen</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reviewer" className="text-sm">
                Bewerter
              </Label>
              <SearchSelect
                options={availableReviewers.map((r) => ({ label: r.name, value: r.id }))}
                value={formData.reviewer_id || ""}
                onChange={async (value) => {
                  const existingReviewer = availableReviewers.find((r) => r.id === value)
                  if (!existingReviewer) {
                    await handleCreateReviewer(value)
                    const newReviewer = availableReviewers.find((r) => r.name === value)
                    if (newReviewer) {
                      updateField("reviewer_id", newReviewer.id)
                    }
                  } else {
                    updateField("reviewer_id", value)
                  }
                }}
                placeholder="Bewerter suchen..."
                emptyText="Kein Bewerter gefunden."
                allowCustom={true}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notiz" className="text-sm">
                Zusätzliche Notizen
              </Label>
              <Textarea
                id="notiz"
                placeholder="Weitere Anmerkungen..."
                value={formData.notiz || ""}
                onChange={(e) => updateField("notiz", e.target.value || null)}
                rows={4}
                className="text-sm"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pb-4">
          <Button type="submit" disabled={disabled} className="w-full sm:flex-1">
            {disabled ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Wird gespeichert...
              </>
            ) : initialData ? (
              "Änderungen speichern"
            ) : (
              "Verkostungsnotiz speichern"
            )}
          </Button>
          {!initialData && (
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/")}
              disabled={disabled}
              className="w-full sm:w-auto"
            >
              Abbrechen
            </Button>
          )}
        </div>
      </form>

      <WineryFormDialog open={showWineryDialog} onOpenChange={setShowWineryDialog} onSuccess={handleWinerySuccess} />
    </>
  )
}
