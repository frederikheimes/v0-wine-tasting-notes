"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Wine, TrendingUp, Star, ChevronDown } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

interface TastingStatsProps {
  tastings: Array<{
    id: string
    reviewers?: { id: string; name: string } | null
    gesamtnote: number | null
  }>
}

export function TastingStats({ tastings }: TastingStatsProps) {
  const [isOpen, setIsOpen] = useState(true)

  const reviewerCounts = tastings.reduce(
    (acc, tasting) => {
      const reviewerName = tasting.reviewers?.name || "Unbekannt"
      acc[reviewerName] = (acc[reviewerName] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const reviewerData = Object.entries(reviewerCounts)
    .map(([name, anzahl]) => ({ name, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl)
    .slice(0, 8)

  const ratingsWithValues = tastings.filter((t) => t.gesamtnote !== null)
  const avgRating =
    ratingsWithValues.length > 0
      ? (ratingsWithValues.reduce((sum, t) => sum + (t.gesamtnote || 0), 0) / ratingsWithValues.length).toFixed(1)
      : "N/A"

  const ratingCounts = [1, 2, 3, 4, 5].map((rating) => ({
    rating: `${rating}★`,
    anzahl: tastings.filter((t) => {
      const note = t.gesamtnote
      if (note === null) return false
      return Math.round(note) === rating
    }).length,
  }))

  const RED_COLOR = "#ef4444"

  return (
    <div className="space-y-4 mb-8">
      <Button
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/50 rounded-lg neon-border-cyan font-mono"
      >
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary animate-neon-pulse" />
          STATISTIKEN
        </h2>
        <ChevronDown className={`h-5 w-5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </Button>

      {isOpen && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-l-4 border-l-primary neon-glow-cyan holographic-border scan-line-effect">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium font-mono">GESAMT VERKOSTUNGEN</CardTitle>
                <Wine className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary font-mono">{tastings.length}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-secondary neon-glow-orange holographic-border scan-line-effect">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium font-mono">DURCHSCHNITT</CardTitle>
                <Star className="h-5 w-5 text-secondary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-secondary font-mono">{avgRating} ★</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="holographic-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-mono">
                  <Wine className="h-5 w-5 text-primary" />
                  NOTIZEN PRO BEWERTER
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={reviewerData} margin={{ top: 10, right: 10, left: 10, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis
                      dataKey="name"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      style={{ fontSize: "12px", fontWeight: 500, fontFamily: "var(--font-mono)" }}
                    />
                    <YAxis style={{ fontSize: "12px", fontFamily: "var(--font-mono)" }} />
                    <Tooltip
                      cursor={false}
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        padding: "8px 12px",
                        fontFamily: "var(--font-mono)",
                      }}
                      labelStyle={{ fontWeight: 600, marginBottom: "4px" }}
                    />
                    <Bar dataKey="anzahl" fill={RED_COLOR} radius={[8, 8, 0, 0]} maxBarSize={60} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="holographic-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-mono">
                  <TrendingUp className="h-5 w-5 text-secondary" />
                  BEWERTUNGSVERTEILUNG
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={ratingCounts} margin={{ top: 10, right: 10, left: 10, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis
                      dataKey="rating"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      style={{ fontSize: "14px", fontWeight: 600, fontFamily: "var(--font-mono)" }}
                    />
                    <YAxis style={{ fontSize: "12px", fontFamily: "var(--font-mono)" }} />
                    <Tooltip
                      cursor={false}
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        padding: "8px 12px",
                        fontFamily: "var(--font-mono)",
                      }}
                      labelStyle={{ fontWeight: 600, marginBottom: "4px" }}
                    />
                    <Bar dataKey="anzahl" fill={RED_COLOR} radius={[8, 8, 0, 0]} maxBarSize={80} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
