"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { WineryFormDialog } from "@/components/winery-form-dialog"
import { Plus, Search, Pencil, Trash2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { deleteWinery } from "@/app/actions/wine-tasting-actions"
import { toast } from "sonner"

interface WineriesClientProps {
  initialWineries: any[]
}

export function WineriesClient({ initialWineries }: WineriesClientProps) {
  const [wineries, setWineries] = useState(initialWineries)
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedWinery, setSelectedWinery] = useState<any | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [wineryToDelete, setWineryToDelete] = useState<any | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const filteredWineries = wineries.filter((winery) => winery.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const handleSuccess = () => {
    window.location.reload()
  }

  const handleEdit = (winery: any) => {
    setSelectedWinery(winery)
    setIsDialogOpen(true)
  }

  const handleCreate = () => {
    setSelectedWinery(null)
    setIsDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!wineryToDelete) return

    setIsDeleting(true)
    try {
      await deleteWinery(wineryToDelete.id)
      toast.success(`Weingut "${wineryToDelete.name}" wurde gelöscht`)
      window.location.reload()
    } catch (error) {
      console.error("[v0] Error deleting winery:", error)
      toast.error("Fehler beim Löschen des Weinguts")
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
      setWineryToDelete(null)
    }
  }

  const handleDeleteClick = (winery: any) => {
    setWineryToDelete(winery)
    setDeleteDialogOpen(true)
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-mono text-3xl sm:text-4xl font-bold text-balance">WEINGÜTER</h1>
            <p className="text-muted-foreground mt-2 text-sm sm:text-base">
              Verwalten Sie Ihre Weingüter und deren Informationen
            </p>
          </div>
          <Button onClick={handleCreate} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Neues Weingut</span>
            <span className="sm:hidden">Neu</span>
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Weingüter durchsuchen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredWineries.map((winery) => (
            <Card key={winery.id} className="relative group hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl">{winery.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {(winery.countries as any)?.name || winery.country || "Kein Land"}
                      {winery.region && ` • ${winery.region}`}
                    </CardDescription>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(winery)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteClick(winery)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              {(winery.special_features || winery.description) && (
                <CardContent>
                  {winery.special_features && (
                    <div className="mb-2">
                      <p className="text-sm font-medium text-muted-foreground">Besonderheiten / USP</p>
                      <p className="text-sm mt-1">{winery.special_features}</p>
                    </div>
                  )}
                  {winery.description && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Beschreibung</p>
                      <p className="text-sm mt-1">{winery.description}</p>
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        {filteredWineries.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Keine Weingüter gefunden</p>
          </div>
        )}
      </div>

      <WineryFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        winery={selectedWinery}
        onSuccess={handleSuccess}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Weingut löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Möchten Sie das Weingut "{wineryToDelete?.name}" wirklich löschen? Diese Aktion kann nicht rückgängig
              gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Wird gelöscht..." : "Löschen"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
