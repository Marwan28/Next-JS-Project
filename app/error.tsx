"use client"

import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/Button"

type ErrorPageProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <AlertTriangle className="mx-auto mb-4 h-16 w-16 text-destructive" />
        <h1 className="mb-2 text-3xl font-bold">Something went wrong</h1>
        <p className="mb-6 text-muted-foreground">
          We couldn&apos;t load this page. Please try again.
        </p>
        <Button onClick={reset}>Try again</Button>
      </div>
    </main>
  )
}
