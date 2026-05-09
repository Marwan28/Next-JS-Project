import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/auth"
import { CartClient } from "@/components/cart/CartClient"

export default async function CartPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect("/login?callbackUrl=/cart")
  }

  return <CartClient userId={session.user.email} />
}
