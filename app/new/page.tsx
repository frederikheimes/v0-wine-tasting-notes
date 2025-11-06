export const dynamic = "force-dynamic";


import { WineTastingForm } from "@/components/wine-tasting-form"
import {
  getPredefinedCountries,
  getPredefinedWineries,
  getPredefinedReviewers,
} from "@/app/actions/wine-tasting-actions"

export default async function NewTastingPage() {
  const countries = await getPredefinedCountries()
  const wineries = await getPredefinedWineries()
  const reviewers = await getPredefinedReviewers()

  return (
    <div className="container mx-auto py-4 sm:py-8 px-3 sm:px-4 max-w-4xl">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-4xl font-bold font-mono tracking-tight mb-2">NEUE VERKOSTUNGSNOTIZ</h1>
        <p className="text-muted-foreground text-sm sm:text-lg">
          Erfassen Sie Ihre Eindrücke und Details zur Weinverkostung
        </p>
      </div>
      <WineTastingForm countries={countries} wineries={wineries} reviewers={reviewers} />
    </div>
  )
}
