"use server"

import { getSupabaseServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { WineTastingInsert, WineryInsert } from "@/types/wine-tasting"

export async function createWineTasting(data: WineTastingInsert) {
  const supabase = await getSupabaseServerClient()

  const { data: tasting, error } = await supabase.from("wine_tastings").insert(data).select().single()

  if (error) {
    console.error("[v0] Error creating wine tasting:", error)
    throw new Error("Fehler beim Erstellen der Verkostungsnotiz")
  }

  revalidatePath("/")
  return tasting
}

export async function getWineTastings(filters?: {
  land?: string
  winery_id?: string
  search?: string
  rating?: string
  weintyp?: string
  region?: string
  sorte?: string
}) {
  try {
    const supabase = await getSupabaseServerClient()

    let query = supabase.from("wine_tastings").select("*").order("created_at", { ascending: false })

    if (filters?.land) {
      query = query.eq("land", filters.land)
    }

    if (filters?.winery_id) {
      query = query.eq("winery_id", filters.winery_id)
    }

    if (filters?.rating) {
      query = query.eq("allgemeine_bewertung", Number.parseInt(filters.rating))
    }

    if (filters?.weintyp) {
      query = query.eq("weintyp", filters.weintyp)
    }

    if (filters?.region) {
      query = query.eq("region", filters.region)
    }

    if (filters?.sorte) {
      query = query.eq("sorte", filters.sorte)
    }

    if (filters?.search) {
      query = query.or(
        `produkt.ilike.%${filters.search}%,sorte.ilike.%${filters.search}%,region.ilike.%${filters.search}%`,
      )
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Error fetching wine tastings:", error)
      return []
    }

    if (!data || data.length === 0) {
      return []
    }

    const wineryIds = [...new Set(data.map((t) => t.winery_id).filter(Boolean))]
    const reviewerIds = [...new Set(data.map((t) => t.reviewer_id).filter(Boolean))]

    // Fetch wineries and reviewers with error handling for rate limits
    const wineriesResult =
      wineryIds.length > 0
        ? await supabase
            .from("wineries")
            .select("id, name, country, region")
            .in("id", wineryIds)
            .then(
              (result) => result,
              (error) => {
                console.error("[v0] Error fetching wineries (rate limited):", error)
                return { data: [] }
              },
            )
        : { data: [] }

    const reviewersResult =
      reviewerIds.length > 0
        ? await supabase
            .from("reviewers")
            .select("id, name")
            .in("id", reviewerIds)
            .then(
              (result) => result,
              (error) => {
                console.error("[v0] Error fetching reviewers (rate limited):", error)
                return { data: [] }
              },
            )
        : { data: [] }

    const wineriesMap = new Map((wineriesResult.data || []).map((w) => [w.id, w]))
    const reviewersMap = new Map((reviewersResult.data || []).map((r) => [r.id, r]))

    const tastingsWithRelations = data.map((tasting) => ({
      ...tasting,
      wineries: tasting.winery_id ? wineriesMap.get(tasting.winery_id) || null : null,
      reviewers: tasting.reviewer_id ? reviewersMap.get(tasting.reviewer_id) || null : null,
    }))

    return tastingsWithRelations
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error("[v0] Rate limit error (JSON parse failed):", error.message)
      return []
    }
    console.error("[v0] Error fetching wine tastings:", error)
    return []
  }
}

export async function getWineTastingById(id: string) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("wine_tastings").select("*").eq("id", id).single()

  if (error) {
    console.error("[v0] Error fetching wine tasting:", error)
    throw new Error("Fehler beim Laden der Verkostungsnotiz")
  }

  const [wineryResult, reviewerResult] = await Promise.all([
    data.winery_id
      ? supabase.from("wineries").select("id, name, country, region").eq("id", data.winery_id).single()
      : Promise.resolve({ data: null }),
    data.reviewer_id
      ? supabase.from("reviewers").select("id, name").eq("id", data.reviewer_id).single()
      : Promise.resolve({ data: null }),
  ])

  return {
    ...data,
    wineries: wineryResult.data,
    reviewers: reviewerResult.data,
  }
}

export async function getPredefinedCountries() {
  try {
    const supabase = await getSupabaseServerClient()

    const { data, error } = await supabase.from("countries").select("id, name").order("name", { ascending: true })

    if (error) {
      console.error("[v0] Error fetching countries:", error)
      return []
    }

    return data
  } catch (error) {
    console.error("[v0] Error fetching countries:", error)
    return []
  }
}

export async function getPredefinedWineries() {
  try {
    const supabase = await getSupabaseServerClient()

    const { data, error } = await supabase
      .from("wineries")
      .select("id, name, country, region")
      .order("name", { ascending: true })

    if (error) {
      console.error("[v0] Error fetching wineries:", error)
      return []
    }

    return data
  } catch (error) {
    console.error("[v0] Error fetching wineries:", error)
    return []
  }
}

export async function getUniqueCountries() {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("wine_tastings").select("land").not("land", "is", null)

  if (error) {
    console.error("[v0] Error fetching countries:", error)
    return []
  }

  const uniqueCountries = [...new Set(data.map((item) => item.land).filter(Boolean))]
  return uniqueCountries.sort()
}

export async function getUniqueWineries() {
  const supabase = await getSupabaseServerClient()

  // Get all unique winery_ids from wine_tastings
  const { data, error } = await supabase.from("wine_tastings").select("winery_id").not("winery_id", "is", null)

  if (error) {
    console.error("[v0] Error fetching wineries:", error)
    return []
  }

  // Get unique winery IDs
  const uniqueWineryIds = [...new Set(data.map((item) => item.winery_id).filter(Boolean))]

  // Fetch winery details for each unique ID
  if (uniqueWineryIds.length === 0) {
    return []
  }

  const { data: wineries, error: wineriesError } = await supabase
    .from("wineries")
    .select("id, name, country, region")
    .in("id", uniqueWineryIds)
    .order("name", { ascending: true })

  if (wineriesError) {
    console.error("[v0] Error fetching winery details:", wineriesError)
    return []
  }

  return wineries || []
}

export async function createWinery(data: WineryInsert) {
  const supabase = await getSupabaseServerClient()

  const insertData = {
    name: data.name,
    country: data.country,
    region: data.region,
  }

  const { data: winery, error } = await supabase
    .from("wineries")
    .insert(insertData)
    .select("id, name, country, region")
    .single()

  if (error) {
    console.error("[v0] Error creating winery:", error)
    throw new Error("Fehler beim Erstellen des Weinguts")
  }

  revalidatePath("/")
  revalidatePath("/new")
  revalidatePath("/wineries")
  return winery
}

export async function getWineryById(id: string) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("wineries").select("id, name, country, region").eq("id", id).single()

  if (error) {
    console.error("[v0] Error fetching winery:", error)
    return null
  }

  return data
}

export async function updateWinery(id: string, data: Partial<WineryInsert>) {
  const supabase = await getSupabaseServerClient()

  const updateData: any = {}
  if (data.name) updateData.name = data.name
  if (data.country) updateData.country = data.country
  if (data.region !== undefined) updateData.region = data.region

  const { data: winery, error } = await supabase
    .from("wineries")
    .update(updateData)
    .eq("id", id)
    .select("id, name, country, region")
    .single()

  if (error) {
    console.error("[v0] Error updating winery:", error)
    throw new Error("Fehler beim Aktualisieren des Weinguts")
  }

  revalidatePath("/")
  revalidatePath("/new")
  revalidatePath("/wineries")
  return winery
}

export async function getPredefinedRegions(country?: string) {
  const supabase = await getSupabaseServerClient()

  let query = supabase.from("regions").select("name, country").order("name", { ascending: true })

  if (country) {
    query = query.eq("country", country)
  }

  const { data, error } = await query

  if (error) {
    console.error("[v0] Error fetching regions:", error)
    if (error.code === "42703" || error.code === "PGRST204" || error.code === "PGRST205") {
      console.warn("[v0] region column doesn't exist yet")
      return []
    }
    return []
  }

  return data || []
}

export async function createRegion(name: string, country: string) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("regions").insert({ name, country }).select().single()

  if (error) {
    console.error("[v0] Error creating region:", error)
    if (error.code === "PGRST204" || error.code === "PGRST205" || error.code === "42P01") {
      console.warn("[v0] Regions table doesn't exist yet. Please run script 004_add_regions_and_update_wineries.sql")
      return { name, country }
    }
    throw new Error("Fehler beim Erstellen der Region")
  }

  revalidatePath("/")
  revalidatePath("/new")
  return data
}

export async function getPredefinedReviewers() {
  try {
    const supabase = await getSupabaseServerClient()

    const { data, error } = await supabase.from("reviewers").select("id, name").order("name", { ascending: true })

    if (error) {
      console.error("[v0] Error fetching reviewers:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("[v0] Error fetching reviewers:", error)
    return []
  }
}

export async function createReviewer(name: string) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("reviewers").insert({ name }).select().single()

  if (error) {
    console.error("[v0] Error creating reviewer:", error)
    throw new Error("Fehler beim Erstellen des Bewerters")
  }

  revalidatePath("/")
  revalidatePath("/new")
  return data
}

export async function getReviewerById(id: string) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("reviewers").select("*").eq("id", id).single()

  if (error) {
    console.error("[v0] Error fetching reviewer:", error)
    return null
  }

  return data
}

export async function createCountry(name: string) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("countries").insert({ name }).select().single()

  if (error) {
    console.error("[v0] Error creating country:", error)
    throw new Error("Fehler beim Erstellen des Landes")
  }

  revalidatePath("/")
  revalidatePath("/new")
  revalidatePath("/wineries")
  return data
}

export async function getCountryByName(name: string) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("countries").select("*").eq("name", name).single()

  if (error) {
    console.error("[v0] Error fetching country:", error)
    return null
  }

  return data
}

export async function getWineTastingsByWinery() {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from("wine_tastings")
    .select("*")
    .not("winery_id", "is", null)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] Error fetching wine tastings by winery:", error)
    throw new Error("Fehler beim Laden der Verkostungsnotizen")
  }

  if (!data || data.length === 0) {
    return {}
  }

  const wineryIds = [...new Set(data.map((t) => t.winery_id).filter(Boolean))]
  const reviewerIds = [...new Set(data.map((t) => t.reviewer_id).filter(Boolean))]

  const [wineriesResult, reviewersResult] = await Promise.all([
    wineryIds.length > 0
      ? supabase.from("wineries").select("id, name, country, region").in("id", wineryIds)
      : Promise.resolve({ data: [] }),
    reviewerIds.length > 0
      ? supabase.from("reviewers").select("id, name").in("id", reviewerIds)
      : Promise.resolve({ data: [] }),
  ])

  const wineriesMap = new Map((wineriesResult.data || []).map((w) => [w.id, w]))
  const reviewersMap = new Map((reviewersResult.data || []).map((r) => [r.id, r]))

  const tastingsWithWineries = data.map((tasting) => ({
    ...tasting,
    wineries: tasting.winery_id ? wineriesMap.get(tasting.winery_id) || null : null,
    reviewers: tasting.reviewer_id ? reviewersMap.get(tasting.reviewer_id) || null : null,
  }))

  // Group by winery
  const grouped = tastingsWithWineries.reduce(
    (acc, tasting) => {
      const winery = (tasting.wineries as any)?.name || "Unbekannt"
      if (!acc[winery]) {
        acc[winery] = []
      }
      acc[winery].push(tasting)
      return acc
    },
    {} as Record<string, typeof tastingsWithWineries>,
  )

  return grouped
}

export async function getWineTastingsByCountry() {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from("wine_tastings")
    .select("*")
    .not("land", "is", null)
    .order("land", { ascending: true })
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] Error fetching wine tastings by country:", error)
    throw new Error("Fehler beim Laden der Verkostungsnotizen")
  }

  // Group by country
  const grouped = data.reduce(
    (acc, tasting) => {
      const country = tasting.land || "Unbekannt"
      if (!acc[country]) {
        acc[country] = []
      }
      acc[country].push(tasting)
      return acc
    },
    {} as Record<string, typeof data>,
  )

  return grouped
}

export async function updateWineTasting(id: string, data: WineTastingInsert) {
  const supabase = await getSupabaseServerClient()

  const { data: tasting, error } = await supabase.from("wine_tastings").update(data).eq("id", id).select().single()

  if (error) {
    console.error("[v0] Error updating wine tasting:", error)
    throw new Error("Fehler beim Aktualisieren der Verkostungsnotiz")
  }

  revalidatePath("/")
  revalidatePath(`/tasting/${id}`)
  return tasting
}

export async function deleteWineTasting(id: string) {
  const supabase = await getSupabaseServerClient()

  const { error } = await supabase.from("wine_tastings").delete().eq("id", id)

  if (error) {
    console.error("[v0] Error deleting wine tasting:", error)
    throw new Error("Fehler beim Löschen der Verkostungsnotiz")
  }

  revalidatePath("/")
}

export async function deleteWinery(id: string) {
  const supabase = await getSupabaseServerClient()

  const { error } = await supabase.from("wineries").delete().eq("id", id)

  if (error) {
    console.error("[v0] Error deleting winery:", error)
    throw new Error("Fehler beim Löschen des Weinguts")
  }

  revalidatePath("/")
  revalidatePath("/new")
  revalidatePath("/wineries")
}

export async function getPredefinedGrapeVarieties() {
  try {
    const supabase = await getSupabaseServerClient()

    const { data, error } = await supabase.from("grape_varieties").select("name").order("name", { ascending: true })

    if (error) {
      console.error("[v0] Error fetching grape varieties:", error)
      if (error.code === "PGRST204" || error.code === "PGRST205" || error.code === "42P01") {
        console.warn("[v0] Grape varieties table doesn't exist yet. Please run script 007_add_grape_varieties.sql")
        return []
      }
      return []
    }

    return data?.map((v) => v.name) || []
  } catch (error) {
    console.error("[v0] Error fetching grape varieties:", error)
    return []
  }
}

export async function createGrapeVariety(name: string) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("grape_varieties").insert({ name }).select().single()

  if (error) {
    console.error("[v0] Error creating grape variety:", error)
    if (error.code === "PGRST204" || error.code === "PGRST205" || error.code === "42P01") {
      console.warn("[v0] Grape varieties table doesn't exist yet. Please run script 007_add_grape_varieties.sql")
      return { name }
    }
    throw new Error("Fehler beim Erstellen der Rebsorte")
  }

  revalidatePath("/")
  revalidatePath("/new")
  return data
}

export async function getPredefinedWineTypes() {
  try {
    const supabase = await getSupabaseServerClient()

    const { data, error } = await supabase.from("wine_types").select("name").order("name", { ascending: true })

    if (error) {
      console.error("[v0] Error fetching wine types:", error)
      if (error.code === "PGRST204" || error.code === "PGRST205" || error.code === "42P01") {
        console.warn(
          "[v0] Wine types table doesn't exist yet. Please run script 009_add_wine_type_quality_and_condition.sql",
        )
        return []
      }
      return []
    }

    return data?.map((v) => v.name) || []
  } catch (error) {
    console.error("[v0] Error fetching wine types:", error)
    return []
  }
}

export async function createWineType(name: string) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("wine_types").insert({ name }).select().single()

  if (error) {
    console.error("[v0] Error creating wine type:", error)
    if (error.code === "PGRST204" || error.code === "PGRST205" || error.code === "42P01") {
      console.warn(
        "[v0] Wine types table doesn't exist yet. Please run script 009_add_wine_type_quality_and_condition.sql",
      )
      return { name }
    }
    throw new Error("Fehler beim Erstellen des Weintyps")
  }

  revalidatePath("/")
  revalidatePath("/new")
  return data
}

export async function getPredefinedQualityLevels(country?: string) {
  try {
    const supabase = await getSupabaseServerClient()

    let query = supabase.from("quality_levels").select("name, country").order("name", { ascending: true })

    if (country) {
      query = query.eq("country", country)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Error fetching quality levels:", error)
      if (error.code === "42703" || error.code === "PGRST204" || error.code === "PGRST205") {
        console.warn(
          "[v0] Quality levels table doesn't exist yet. Please run script 009_add_wine_type_quality_and_condition.sql",
        )
        return []
      }
      return []
    }

    return data?.map((v) => v.name) || []
  } catch (error) {
    console.error("[v0] Error fetching quality levels:", error)
    return []
  }
}

export async function createQualityLevel(name: string, country?: string) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("quality_levels").insert({ name, country }).select().single()

  if (error) {
    console.error("[v0] Error creating quality level:", error)
    if (error.code === "PGRST204" || error.code === "PGRST205" || error.code === "42P01") {
      console.warn(
        "[v0] Quality levels table doesn't exist yet. Please run script 009_add_wine_type_quality_and_condition.sql",
      )
      return { name, country }
    }
    throw new Error("Fehler beim Erstellen der Qualitätsstufe")
  }

  revalidatePath("/")
  revalidatePath("/new")
  return data
}

export async function getUniqueWineTypes() {
  console.log("[v0] getUniqueWineTypes: weintyp column doesn't exist yet, returning empty array")
  return []

  /* Uncomment when script 009 is executed:
  const supabase = await getSupabaseServerClient()

  try {
    const { data, error } = await supabase.from("wine_tastings").select("weintyp").not("weintyp", "is", null)

    if (error) {
      console.error("[v0] Error fetching wine types:", error)
      return []
    }

    const uniqueTypes = [...new Set(data.map((item) => item.weintyp).filter(Boolean))]
    return uniqueTypes.sort()
  } catch (error) {
    console.error("[v0] Caught error in getUniqueWineTypes:", error)
    return []
  }
  */
}

export async function getUniqueRegions() {
  console.log("[v0] getUniqueRegions: region column doesn't exist yet, returning empty array")
  return []

  /* Uncomment when script 009 is executed:
  const supabase = await getSupabaseServerClient()

  try {
    const { data, error } = await supabase.from("wine_tastings").select("region").not("region", "is", null)

    if (error) {
      console.error("[v0] Error fetching regions:", error)
      return []
    }

    const uniqueRegions = [...new Set(data.map((item) => item.region).filter(Boolean))]
    return uniqueRegions.sort()
  } catch (error) {
    console.error("[v0] Caught error in getUniqueRegions:", error)
    return []
  }
  */
}

export async function getUniqueGrapeVarieties() {
  console.log("[v0] getUniqueGrapeVarieties: sorte column doesn't exist yet, returning empty array")
  return []

  /* Uncomment when script 007 is executed:
  const supabase = await getSupabaseServerClient()

  try {
    const { data, error } = await supabase.from("wine_tastings").select("sorte").not("sorte", "is", null)

    if (error) {
      console.error("[v0] Error fetching grape varieties:", error)
      return []
    }

    const uniqueVarieties = [...new Set(data.map((item) => item.sorte).filter(Boolean))]
    return uniqueVarieties.sort()
  } catch (error) {
    console.error("[v0] Caught error in getUniqueGrapeVarieties:", error)
    return []
  }
  */
}
