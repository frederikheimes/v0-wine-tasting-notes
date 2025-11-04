import jsPDF from "jspdf"
import type { WineTasting } from "@/types/wine-tasting"

export function generateWineTastingPDF(tasting: WineTasting, reviewerName?: string) {
  const pdf = new jsPDF()

  // Set font
  pdf.setFont("helvetica")

  const pageHeight = 297 // A4 height in mm
  const bottomMargin = 30 // Space for footer
  const maxYPos = pageHeight - bottomMargin

  const addNewPageIfNeeded = () => {
    if (yPos > maxYPos) {
      pdf.addPage()
      yPos = 20 // Reset to top of new page
    }
  }

  pdf.setFontSize(20)
  pdf.setTextColor(114, 47, 55) // Wine color
  pdf.text("Weinverkostungsnotiz", 105, 20, { align: "center" })

  // Add a decorative line under the title
  pdf.setDrawColor(114, 47, 55)
  pdf.setLineWidth(0.5)
  pdf.line(40, 25, 170, 25)

  let yPos = 40
  const lineHeight = 7
  const leftMargin = 20
  const rightMargin = 190
  const labelWidth = 50

  const addField = (label: string, value: string | null | undefined, isMultiline = false) => {
    if (!value) return

    addNewPageIfNeeded()

    pdf.setFontSize(10)
    pdf.setTextColor(60, 60, 60)
    pdf.setFont("helvetica", "bold")
    pdf.text(`${label}: `, leftMargin, yPos)

    pdf.setFont("helvetica", "normal")
    pdf.setTextColor(0, 0, 0)

    if (isMultiline) {
      const lines = pdf.splitTextToSize(value, rightMargin - leftMargin - labelWidth)
      pdf.text(lines, leftMargin + labelWidth, yPos)
      yPos += lines.length * lineHeight
    } else {
      pdf.text(value, leftMargin + labelWidth, yPos)
      yPos += lineHeight
    }
  }

  const addSectionHeader = (title: string) => {
    addNewPageIfNeeded()

    pdf.setFontSize(13)
    pdf.setFont("helvetica", "bold")
    pdf.setTextColor(114, 47, 55)
    pdf.text(title, leftMargin, yPos)
    yPos += lineHeight + 2
  }

  // Product Information
  addSectionHeader("Produkt")

  // Add "Erstellt am" on the same line as "Produkt" header, aligned to the right
  pdf.setFontSize(9)
  pdf.setFont("helvetica", "normal")
  pdf.setTextColor(100, 100, 100)
  pdf.text(
    `Erstellt am: ${new Date(tasting.created_at).toLocaleDateString("de-DE")}`,
    rightMargin,
    yPos - lineHeight - 2,
    { align: "right" },
  )

  addField("Produkt", tasting.produkt)
  addField("Jahrgang", tasting.jahrgang)
  addField("Sorte", tasting.sorte)
  addField("Weintyp", tasting.weintyp)
  addField("Qualitätsstufe", tasting.qualitaetsstufe)
  yPos += 5

  // Origin Information
  addSectionHeader("Herkunft")
  addField("Land", tasting.land)
  addField("Region", tasting.region)
  addField("Weingut", tasting.wineries?.name || tasting.lieferant)
  yPos += 5

  if (tasting.fuellmenge || tasting.versiegelung || tasting.korken) {
    addSectionHeader("Beschaffenheit")
    if (tasting.fuellmenge) addField("Füllmenge", `${tasting.fuellmenge} ml`)
    addField("Ware", tasting.versiegelung)
    addField("Korken", tasting.korken)
    yPos += 5
  }

  // Winery Details
  if (tasting.argumente_weingut || tasting.besonderheiten) {
    addSectionHeader("Weingut")
    addField("Argumente", tasting.argumente_weingut, true)
    addField("Besonderheiten", tasting.besonderheiten, true)
    yPos += 5
  }

  if (tasting.gesamtnote) {
    addSectionHeader("Detaillierte Bewertung (1-5 Sterne)")
    if (tasting.rating_farbe)
      addField("Farbe", `${"★".repeat(tasting.rating_farbe)}${"☆".repeat(5 - tasting.rating_farbe)}`)
    if (tasting.rating_klarheit)
      addField("Klarheit", `${"★".repeat(tasting.rating_klarheit)}${"☆".repeat(5 - tasting.rating_klarheit)}`)
    if (tasting.rating_perllage)
      addField("Perllage", `${"★".repeat(tasting.rating_perllage)}${"☆".repeat(5 - tasting.rating_perllage)}`)
    if (tasting.rating_mundgefuehl)
      addField("Mundgefühl", `${"★".repeat(tasting.rating_mundgefuehl)}${"☆".repeat(5 - tasting.rating_mundgefuehl)}`)
    if (tasting.rating_duft_klarheit)
      addField(
        "Duft Klarheit",
        `${"★".repeat(tasting.rating_duft_klarheit)}${"☆".repeat(5 - tasting.rating_duft_klarheit)}`,
      )
    if (tasting.rating_duft_aroma)
      addField("Duft Aroma", `${"★".repeat(tasting.rating_duft_aroma)}${"☆".repeat(5 - tasting.rating_duft_aroma)}`)
    if (tasting.rating_geschmack_reintoenigk)
      addField(
        "Geschmack Reintönigkeit",
        `${"★".repeat(tasting.rating_geschmack_reintoenigk)}${"☆".repeat(5 - tasting.rating_geschmack_reintoenigk)}`,
      )
    if (tasting.rating_geschmack_abstimmung)
      addField(
        "Geschmack Abstimmung",
        `${"★".repeat(tasting.rating_geschmack_abstimmung)}${"☆".repeat(5 - tasting.rating_geschmack_abstimmung)}`,
      )
    if (tasting.rating_geschmack_koerper)
      addField(
        "Geschmack Körper",
        `${"★".repeat(tasting.rating_geschmack_koerper)}${"☆".repeat(5 - tasting.rating_geschmack_koerper)}`,
      )
    if (tasting.rating_geschmack_nachhalt)
      addField(
        "Geschmack Nachhaltigkeit",
        `${"★".repeat(tasting.rating_geschmack_nachhalt)}${"☆".repeat(5 - tasting.rating_geschmack_nachhalt)}`,
      )

    pdf.setFontSize(11)
    pdf.setFont("helvetica", "bold")
    pdf.setTextColor(114, 47, 55)
    addField(
      "Gesamtnote",
      `${"★".repeat(Math.round(tasting.gesamtnote))}${"☆".repeat(5 - Math.round(tasting.gesamtnote))} (${tasting.gesamtnote.toFixed(2)})`,
    )
    yPos += 5
  }

  // Tasting Notes
  addSectionHeader("Verkostungsnotizen")
  addField("Erscheinungsbild", tasting.erscheinungsbild, true)
  addField("Geruchsbild", tasting.geruchsbild, true)
  addField("Geschmacksbild", tasting.geschmacksbild, true)
  yPos += 5

  // Rating and Notes
  addSectionHeader("Weitere Informationen")
  if (reviewerName) {
    addField("Bewerter", reviewerName)
  }

  addField("Notiz", tasting.notiz, true)

  const currentPage = pdf.internal.pages.length - 1
  pdf.setPage(currentPage)

  pdf.setDrawColor(200, 200, 200)
  pdf.setLineWidth(0.3)
  pdf.line(20, pageHeight - 22, 190, pageHeight - 22)

  pdf.setFontSize(8)
  pdf.setTextColor(128, 128, 128)
  pdf.text("Weinverkostungsnotiz - Generiert mit v0", leftMargin, pageHeight - 17)

  return pdf
}
