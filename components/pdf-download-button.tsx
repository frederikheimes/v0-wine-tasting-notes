"use client"

import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { generateWineTastingPDF } from "@/lib/pdf-generator"
import type { WineTasting } from "@/types/wine-tasting"
import { toast } from "sonner"

interface PDFDownloadButtonProps {
  tasting: WineTasting
  reviewerName?: string
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg" | "icon"
}

export function PDFDownloadButton({
  tasting,
  reviewerName,
  variant = "outline",
  size = "default",
}: PDFDownloadButtonProps) {
  const handleDownload = () => {
    try {
      const pdf = generateWineTastingPDF(tasting, reviewerName)
      const filename = `Verkostung_${tasting.produkt || "Notiz"}_${new Date().toISOString().split("T")[0]}.pdf`
      pdf.save(filename)
      toast.success("PDF erfolgreich heruntergeladen")
    } catch (error) {
      console.error("[v0] Error generating PDF:", error)
      toast.error("Fehler beim Erstellen des PDFs")
    }
  }

  return (
    <Button onClick={handleDownload} variant={variant} size={size}>
      <Download className="h-4 w-4 mr-2" />
      PDF Download
    </Button>
  )
}
