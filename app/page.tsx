// /app/page.tsx
import { Suspense } from "react"
import ClientHomePage from "./client-home"

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<div>Lädt...</div>}>
      <ClientHomePage />
    </Suspense>
  )
}
