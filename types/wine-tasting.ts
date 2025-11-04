export interface WineTasting {
  id: string
  created_at: string
  updated_at: string
  winery_id: string | null
  region: string | null
  land: string | null
  besonderheiten: string | null
  erscheinungsbild: string | null
  geruchsbild: string | null
  geschmacksbild: string | null
  produkt: string | null
  jahrgang: string | null
  sorte: string | null
  weintyp: string | null
  qualitaetsstufe: string | null
  fuellmenge: number | null
  versiegelung: string | null
  korken: string | null
  allgemeine_bewertung: number | null
  notiz: string | null
  reviewer_id: string | null
  rating_farbe: number | null
  rating_klarheit: number | null
  rating_perllage: number | null
  rating_mundgefuehl: number | null
  rating_duft_klarheit: number | null
  rating_duft_aroma: number | null
  rating_geschmack_reintoenigk: number | null
  rating_geschmack_abstimmung: number | null
  rating_geschmack_koerper: number | null
  rating_geschmack_nachhalt: number | null
  gesamtnote: number | null
  wineries?: {
    id: string
    name: string
    country: string | null
    region: string | null
  } | null
  reviewers?: {
    id: string
    name: string
  } | null
}

export type WineTastingInsert = Omit<WineTasting, "id" | "created_at" | "updated_at">

export interface Reviewer {
  id: string
  name: string
  created_at: string
}

export interface Winery {
  id: string
  name: string
  country_id: string | null
  country?: string | null
  region: string | null
  special_features: string | null
  description: string | null
  created_at: string
}

export type WineryInsert = Omit<Winery, "id" | "created_at" | "country">

export interface Country {
  id: string
  name: string
  created_at: string
}
