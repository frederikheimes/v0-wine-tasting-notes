import { getPredefinedWineries } from "@/app/actions/wine-tasting-actions"
import { WineriesClient } from "@/components/wineries-client"

export default async function WineriesPage() {
  const wineries = await getPredefinedWineries()

  return (
    <div className="container mx-auto py-8 px-4">
      <WineriesClient initialWineries={wineries} />
    </div>
  )
}
