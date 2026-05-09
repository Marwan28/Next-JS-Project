import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/auth"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/Button"

export default async function CheckoutPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect("/login?callbackUrl=/checkout")
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-success" />
        <h1 className="mb-2 text-3xl font-bold">Checkout Ready</h1>
        <p className="mb-6 text-muted-foreground">
          Your cart checkout flow is handled from the cart page. Orders are
          created when you click Proceed to Checkout.
        </p>
        <Link href="/cart">
          <Button>Back to Cart</Button>
        </Link>
      </div>
    </main>
  )
}
