import { Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background">
      <div className="text-center">
        <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading NovaCart...</p>
      </div>
    </main>
  )
}
