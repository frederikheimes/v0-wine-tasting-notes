"use client"

import type React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import type { WineTasting } from "@/types/wine-tasting"
import { MapPin, Calendar, Wine, Star, Pencil, Trash2, Download, FileText } from "lucide-react"
import { deleteWineTasting } from "@/app/actions/wine-tasting-actions"
import { useState, useTransition } from "react"
import { EditTastingDialog } from "./edit-tasting-dialog"
import { generateWineTastingPDF } from "@/lib/pdf-generator"
import { generateWineTastingCSV } from "@/lib/csv-generator"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface TastingCardProps {
  tasting: WineTasting
}

export function TastingCard({ tasting }: TastingCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("de-DE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const handleDelete = () => {
    startTransition(async () => {
      try {
        await deleteWineTasting(tasting.id)
      } catch (error) {
        console.error("[v0] Error deleting tasting:", error)
      }
    })
  }

  const handleDownloadPDF = (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const reviewerName = tasting.reviewers?.name
      const pdf = generateWineTastingPDF(tasting, reviewerName)
      const fileName = `${tasting.produkt || "Verkostung"}_${tasting.jahrgang || ""}.pdf`.replace(/\s+/g, "_")
      pdf.save(fileName)
      toast.success("PDF wurde heruntergeladen!")
    } catch (error) {
      console.error("[v0] Error generating PDF:", error)
      toast.error("Fehler beim Erstellen des PDFs")
    }
  }

  const handleDownloadCSV = (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const reviewerName = tasting.reviewers?.name
      const csv = generateWineTastingCSV(tasting, reviewerName)
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)
      const fileName = `${tasting.produkt || "Verkostung"}_${tasting.jahrgang || ""}.csv`.replace(/\s+/g, "_")
      link.setAttribute("href", url)
      link.setAttribute("download", fileName)
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success("CSV wurde heruntergeladen!")
    } catch (error) {
      console.error("[v0] Error generating CSV:", error)
      toast.error("Fehler beim Erstellen der CSV")
    }
  }

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't open dialog if clicking on buttons or interactive elements
    const target = e.target as HTMLElement
    if (target.closest("button") || target.closest('[role="dialog"]')) {
      return
    }
    setIsEditOpen(true)
  }

  return (
    <>
      <Card className="h-full transition-all hover:shadow-lg group relative cursor-pointer" onClick={handleCardClick}>
        <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 z-10 flex gap-1 sm:gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7 sm:h-8 sm:w-8 shadow-md"
            onClick={handleDownloadPDF}
            title="Als PDF herunterladen"
          >
            <Download className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7 sm:h-8 sm:w-8 shadow-md"
            onClick={handleDownloadCSV}
            title="Als CSV herunterladen"
          >
            <FileText className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7 sm:h-8 sm:w-8 shadow-md"
            onClick={(e) => {
              e.stopPropagation()
              setIsEditOpen(true)
            }}
          >
            <Pencil className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="icon"
                variant="destructive"
                className="h-7 w-7 sm:h-8 sm:w-8 shadow-md"
                onClick={(e) => e.stopPropagation()}
              >
                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent onClick={(e) => e.stopPropagation()}>
              <AlertDialogHeader>
                <AlertDialogTitle>Notiz löschen?</AlertDialogTitle>
                <AlertDialogDescription>
                  Diese Aktion kann nicht rückgängig gemacht werden. Die Verkostungsnotiz wird dauerhaft gelöscht.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} disabled={isPending}>
                  {isPending ? "Wird gelöscht..." : "Löschen"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <CardHeader>
          <div className="flex items-start justify-between gap-2 sm:gap-4 pr-16 sm:pr-20">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg sm:text-xl mb-2 line-clamp-2">
                {tasting.produkt || "Unbenannter Wein"}
              </CardTitle>
              <CardDescription className="flex flex-wrap gap-2 items-center text-xs sm:text-sm">
                {tasting.sorte && (
                  <span className="flex items-center gap-1">
                    <Wine className="h-3 w-3" />
                    {tasting.sorte}
                  </span>
                )}
                {tasting.jahrgang && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {tasting.jahrgang}
                  </span>
                )}
              </CardDescription>
            </div>
            {tasting.gesamtnote && (
              <div className="flex flex-col items-end gap-1 shrink-0">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => i + 1).map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        "h-3 w-3 sm:h-4 sm:w-4",
                        star <= Math.round(tasting.gesamtnote!) ? "fill-yellow-400 text-yellow-400" : "text-gray-300",
                      )}
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">{tasting.gesamtnote.toFixed(1)}/5</span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {tasting.land && (
              <Badge variant="secondary" className="flex items-center gap-1 text-xs">
                <MapPin className="h-3 w-3" />
                {tasting.land}
              </Badge>
            )}
            {tasting.region && (
              <Badge variant="outline" className="text-xs">
                {tasting.region}
              </Badge>
            )}
            {tasting.wineries?.name && (
              <Badge variant="outline" className="text-xs">
                {tasting.wineries.name}
              </Badge>
            )}
          </div>

          {tasting.geschmacksbild && (
            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">{tasting.geschmacksbild}</p>
          )}

          <div className="text-xs text-muted-foreground pt-2 border-t">
            Verkostet am {formatDate(tasting.created_at)}
          </div>
        </CardContent>
      </Card>

      <EditTastingDialog tasting={tasting} open={isEditOpen} onOpenChange={setIsEditOpen} />
    </>
  )
}
