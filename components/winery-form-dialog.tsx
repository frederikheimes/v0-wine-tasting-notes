"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Combobox } from "@/components/ui/combobox"
import {
  createWinery,
  updateWinery,
  getPredefinedCountries,
  getPredefinedRegions,
  createCountry,
} from "@/app/actions/wine-tasting-actions"
import { toast } from "sonner"
import type { Winery } from "@/types/wine-tasting"

interface WineryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  winery?: Winery | null
  onSuccess?: () => void
}

export function WineryFormDialog({ open, onOpenChange, winery, onSuccess }: WineryFormDialogProps) {
  const [name, setName] = useState("")
  const [countryId, setCountryId] = useState("")
  const [region, setRegion] = useState("")
  const [specialFeatures, setSpecialFeatures] = useState("")
  const [description, setDescription] = useState("")
  const [availableCountries, setAvailableCountries] = useState<Array<{ label: string; value: string }>>([])
  const [availableRegions, setAvailableRegions] = useState<string[]>([])
  const [selectedCountryName, setSelectedCountryName] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (winery) {
      setName(winery.name || "")
      setCountryId(winery.country_id || "")
      setRegion(winery.region || "")
      setSpecialFeatures(winery.special_features || "")
      setDescription(winery.description || "")
    } else {
      setName("")
      setCountryId("")
      setRegion("")
      setSpecialFeatures("")
      setDescription("")
    }
  }, [winery, open])

  useEffect(() => {
    async function loadCountries() {
      const countries = await getPredefinedCountries()
      setAvailableCountries(countries.map((c: any) => ({ label: c.name, value: c.id })))
    }
    if (open) {
      loadCountries()
    }
  }, [open])

  useEffect(() => {
    async function loadRegions() {
      if (selectedCountryName) {
        const regions = await getPredefinedRegions(selectedCountryName)
        setAvailableRegions(regions.map((r: any) => r.name))
      } else {
        setAvailableRegions([])
      }
    }
    loadRegions()
  }, [selectedCountryName])

  useEffect(() => {
    const country = availableCountries.find((c) => c.value === countryId)
    setSelectedCountryName(country?.label || "")
  }, [countryId, availableCountries])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const wineryData = {
        name,
        country_id: countryId || null,
        region: region || null,
        special_features: specialFeatures || null,
        description: description || null,
      }

      if (winery) {
        await updateWinery(winery.id, wineryData)
        toast.success("Weingut erfolgreich aktualisiert")
      } else {
        await createWinery(wineryData)
        toast.success("Weingut erfolgreich erstellt")
      }

      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      toast.error(winery ? "Fehler beim Aktualisieren des Weinguts" : "Fehler beim Erstellen des Weinguts")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateCountry = async (countryName: string) => {
    try {
      const newCountry = await createCountry(countryName)
      setAvailableCountries((prev) => [...prev, { label: newCountry.name, value: newCountry.id }])
      setCountryId(newCountry.id)
      toast.success(`Land "${countryName}" wurde erstellt`)
      return newCountry.id
    } catch (error) {
      toast.error("Fehler beim Erstellen des Landes")
      return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base sm:text-lg">
            {winery ? "Weingut bearbeiten" : "Neues Weingut anlegen"}
          </DialogTitle>
          <DialogDescription className="text-sm">
            {winery
              ? "Bearbeiten Sie die Informationen des Weinguts."
              : "Legen Sie ein neues Weingut mit allen Details an."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm">
              Name des Weinguts *
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. Villa Armellina"
              required
              className="text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="country" className="text-sm">
              Land *
            </Label>
            <Combobox
              options={availableCountries}
              value={countryId}
              onValueChange={setCountryId}
              placeholder="Land auswählen..."
              searchPlaceholder="Land suchen..."
              emptyText="Kein Land gefunden"
              allowCustom
              onCreateNew={handleCreateCountry}
              createNewLabel="Neues Land anlegen"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="region" className="text-sm">
              Region
            </Label>
            <Combobox
              options={availableRegions}
              value={region}
              onValueChange={setRegion}
              placeholder="Region auswählen..."
              searchPlaceholder="Region suchen..."
              emptyText="Keine Region gefunden"
              allowCustom
              disabled={!countryId}
            />
            {!countryId && <p className="text-xs text-muted-foreground">Bitte wählen Sie zuerst ein Land aus</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialFeatures" className="text-sm">
              Besonderheiten / USP
            </Label>
            <Textarea
              id="specialFeatures"
              value={specialFeatures}
              onChange={(e) => setSpecialFeatures(e.target.value)}
              placeholder="Terroir, Weingut, Winemaker, Auszeichnungen etc."
              rows={4}
              className="text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm">
              Beschreibung
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Weitere Informationen zum Weingut"
              rows={3}
              className="text-sm"
            />
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
              Abbrechen
            </Button>
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? "Wird gespeichert..." : winery ? "Aktualisieren" : "Erstellen"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
