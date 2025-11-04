"use client"

import { useTransition, useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { WineTastingForm } from "./wine-tasting-form"
import type { WineTasting } from "@/types/wine-tasting"
import {
  updateWineTasting,
  getPredefinedCountries,
  getPredefinedWineries,
  getPredefinedReviewers,
} from "@/app/actions/wine-tasting-actions"
import { toast } from "sonner"

interface EditTastingDialogProps {
  tasting: WineTasting
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditTastingDialog({ tasting, open, onOpenChange }: EditTastingDialogProps) {
  const [isPending, startTransition] = useTransition()
  const [countries, setCountries] = useState<string[]>([])
  const [wineries, setWineries] = useState<
    Array<{
      id: string
      name: string
      country: string | null
      region: string | null
      country_id: string
      special_features: string
      description: string
      countries: any
    }>
  >([])
  const [reviewers, setReviewers] = useState<Array<{ id: string; name: string }>>([])

  useEffect(() => {
    if (open) {
      console.log("[v0] Edit dialog opened with tasting:", tasting)
      Promise.all([getPredefinedCountries(), getPredefinedWineries(), getPredefinedReviewers()]).then(
        ([countriesData, wineriesData, reviewersData]) => {
          console.log("[v0] Loaded wineries:", wineriesData)
          console.log("[v0] Loaded reviewers:", reviewersData)
          setCountries(countriesData)
          setWineries(
            wineriesData.map((w) => ({
              id: w.id,
              name: w.name,
              country: w.countries?.name || null,
              region: w.region || null,
              country_id: w.country_id,
              special_features: w.special_features,
              description: w.description,
              countries: w.countries,
            })),
          )
          setReviewers(reviewersData)
        },
      )
    }
  }, [open, tasting])

  const handleSubmit = async (data: any) => {
    startTransition(async () => {
      try {
        await updateWineTasting(tasting.id, data)
        toast.success("Verkostungsnotiz erfolgreich aktualisiert!")
        onOpenChange(false)
      } catch (error) {
        console.error("[v0] Error updating tasting:", error)
        toast.error("Fehler beim Aktualisieren der Notiz")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[100vw] sm:max-w-4xl max-h-[90vh] overflow-y-auto px-4 sm:px-6">
        <DialogHeader>
          <DialogTitle>Verkostungsnotiz bearbeiten</DialogTitle>
        </DialogHeader>
        <WineTastingForm
          initialData={tasting}
          onSubmit={handleSubmit}
          isPending={isPending}
          countries={countries}
          wineries={wineries}
          reviewers={reviewers}
        />
      </DialogContent>
    </Dialog>
  )
}
