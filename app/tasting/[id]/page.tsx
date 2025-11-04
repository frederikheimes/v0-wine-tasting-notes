import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { getWineTastingById, getReviewerById } from "@/app/actions/wine-tasting-actions"
import { PDFDownloadButton } from "@/components/pdf-download-button"
import { ArrowLeft, Calendar, MapPin, Wine, Star, Eye, Mouse as Nose, Grape, User } from "lucide-react"

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default async function TastingDetailPage({ params }: PageProps) {
  const { id } = await params

  let tasting
  try {
    tasting = await getWineTastingById(id)
  } catch {
    notFound()
  }

  let reviewerName: string | undefined
  if (tasting.reviewer_id) {
    const reviewer = await getReviewerById(tasting.reviewer_id)
    reviewerName = reviewer?.name
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("de-DE", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const ratingLabels = ["", "Mangelhaft", "Ausreichend", "Befriedigend", "Gut", "Hervorragend"]

  return (
    <div className="container mx-auto py-4 sm:py-8 px-4 max-w-5xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 mb-6">
        <Button variant="ghost" asChild size="sm">
          <Link href="/">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <span className="text-sm">Zurück</span>
          </Link>
        </Button>
        <PDFDownloadButton tasting={tasting} reviewerName={reviewerName} />
      </div>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-start justify-between gap-4">
          <div className="flex-1 w-full">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-3 text-balance">
              {tasting.produkt || "Unbenannter Wein"}
            </h1>
            <div className="flex flex-wrap gap-2 sm:gap-3 items-center text-sm sm:text-base text-muted-foreground">
              {tasting.sorte && (
                <span className="flex items-center gap-1.5">
                  <Wine className="h-4 w-4" />
                  {tasting.sorte}
                </span>
              )}
              {tasting.jahrgang && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  Jahrgang {tasting.jahrgang}
                </span>
              )}
              {tasting.land && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {tasting.land}
                  {tasting.region && `, ${tasting.region}`}
                </span>
              )}
            </div>
          </div>
          {tasting.allgemeine_bewertung && (
            <div className="text-center bg-primary/10 px-4 sm:px-6 py-3 sm:py-4 rounded-lg shrink-0 w-full sm:w-auto">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Star className="h-5 w-5 sm:h-6 sm:w-6 fill-primary text-primary" />
                <span className="text-2xl sm:text-3xl font-bold">{tasting.allgemeine_bewertung}</span>
                <span className="text-muted-foreground text-sm sm:text-base">/5</span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">{ratingLabels[tasting.allgemeine_bewertung]}</p>
            </div>
          )}
        </div>

        <Separator />

        {/* Weingut & Herkunft */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wine className="h-5 w-5" />
              Weingut & Herkunft
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {tasting.lieferant && (
                <Badge variant="secondary" className="text-base px-3 py-1">
                  {tasting.lieferant}
                </Badge>
              )}
              {tasting.region && (
                <Badge variant="outline" className="text-base px-3 py-1">
                  {tasting.region}
                </Badge>
              )}
              {tasting.land && (
                <Badge variant="outline" className="text-base px-3 py-1">
                  {tasting.land}
                </Badge>
              )}
            </div>

            {tasting.argumente_weingut && (
              <div>
                <h4 className="font-semibold mb-2">Argumente für das Weingut</h4>
                <p className="text-muted-foreground leading-relaxed">{tasting.argumente_weingut}</p>
              </div>
            )}

            {tasting.besonderheiten && (
              <div>
                <h4 className="font-semibold mb-2">Besonderheiten</h4>
                <p className="text-muted-foreground leading-relaxed">{tasting.besonderheiten}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Verkostungsnotizen */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-3">
          {tasting.erscheinungsbild && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Eye className="h-5 w-5" />
                  Erscheinungsbild
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{tasting.erscheinungsbild}</p>
              </CardContent>
            </Card>
          )}

          {tasting.geruchsbild && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Nose className="h-5 w-5" />
                  Geruchsbild
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{tasting.geruchsbild}</p>
              </CardContent>
            </Card>
          )}

          {tasting.geschmacksbild && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Grape className="h-5 w-5" />
                  Geschmacksbild
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{tasting.geschmacksbild}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Bewertung & Bewerter */}
        {reviewerName && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Bewerter
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg">{reviewerName}</p>
            </CardContent>
          </Card>
        )}

        {/* Zusätzliche Notizen */}
        {tasting.notiz && (
          <Card>
            <CardHeader>
              <CardTitle>Zusätzliche Notizen</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{tasting.notiz}</p>
            </CardContent>
          </Card>
        )}

        {/* Metadata */}
        <Card className="bg-muted/50">
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
              <div>
                <span className="font-medium">Erstellt:</span> {formatDate(tasting.created_at)}
              </div>
              {tasting.updated_at !== tasting.created_at && (
                <div>
                  <span className="font-medium">Aktualisiert:</span> {formatDate(tasting.updated_at)}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
