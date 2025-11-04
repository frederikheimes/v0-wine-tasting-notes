import type { WineTasting } from "@/types/wine-tasting"

export function generateWineTastingCSV(tasting: WineTasting, reviewerName?: string): string {
  const escapeCSV = (value: string | null | undefined): string => {
    if (!value) return ""
    // Escape quotes and wrap in quotes if contains semicolon, quote, or newline
    if (value.includes(";") || value.includes('"') || value.includes("\n")) {
      return `"${value.replace(/"/g, '""')}"`
    }
    return value
  }

  const rows = [
    // Header row with all fields
    [
      "Produkt",
      "Jahrgang",
      "Sorte",
      "Weintyp",
      "Qualitätsstufe",
      "Land",
      "Region",
      "Weingut",
      "Besonderheiten",
      "Füllmenge (ml)",
      "Ware",
      "Korken",
      "Farbe",
      "Klarheit",
      "Perllage",
      "Mundgefühl",
      "Duft Klarheit",
      "Duft Aroma",
      "Geschmack Reintönigkeit",
      "Geschmack Abstimmung",
      "Geschmack Körper",
      "Geschmack Nachhaltigkeit",
      "Gesamtnote",
      "Erscheinungsbild",
      "Geruchsbild",
      "Geschmacksbild",
      "Bewerter",
      "Zusätzliche Notizen",
      "Erstellt am",
    ],
    // Data row
    [
      escapeCSV(tasting.produkt),
      escapeCSV(tasting.jahrgang),
      escapeCSV(tasting.sorte),
      escapeCSV(tasting.weintyp),
      escapeCSV(tasting.qualitaetsstufe),
      escapeCSV(tasting.land),
      escapeCSV(tasting.region),
      escapeCSV(tasting.wineries?.name || tasting.lieferant),
      escapeCSV(tasting.besonderheiten),
      tasting.fuellmenge?.toString() || "",
      escapeCSV(tasting.versiegelung),
      escapeCSV(tasting.korken),
      tasting.rating_farbe?.toString() || "",
      tasting.rating_klarheit?.toString() || "",
      tasting.rating_perllage?.toString() || "",
      tasting.rating_mundgefuehl?.toString() || "",
      tasting.rating_duft_klarheit?.toString() || "",
      tasting.rating_duft_aroma?.toString() || "",
      tasting.rating_geschmack_reintoenigk?.toString() || "",
      tasting.rating_geschmack_abstimmung?.toString() || "",
      tasting.rating_geschmack_koerper?.toString() || "",
      tasting.rating_geschmack_nachhalt?.toString() || "",
      tasting.gesamtnote?.toString() || "",
      escapeCSV(tasting.erscheinungsbild),
      escapeCSV(tasting.geruchsbild),
      escapeCSV(tasting.geschmacksbild),
      escapeCSV(reviewerName),
      escapeCSV(tasting.notiz),
      new Date(tasting.created_at).toLocaleDateString("de-DE"),
    ],
  ]

  // Use semicolon as separator for German systems
  return rows.map((row) => row.join(";")).join("\n")
}
