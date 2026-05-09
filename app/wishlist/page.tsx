import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/auth"
import { WishlistClient } from "@/components/wishlist/WishlistClient"

export default async function WishlistPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect("/login?callbackUrl=/wishlist")
  }

  return <WishlistClient userId={session.user.email} />
}
