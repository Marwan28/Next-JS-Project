"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Heart, LogOut, ShoppingCart, User } from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import { useQuery } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { getCartItems } from "@/lib/api/cart"
import { getWishlistItems } from "@/lib/api/wishlist"

export function Navbar() {
  const router = useRouter()
  const { data: session } = useSession()
  const [showUserMenu, setShowUserMenu] = useState(false)

  const userId = session?.user.email || ""
  const isAuthenticated = Boolean(session?.user && userId)

  const cartQuery = useQuery({
    queryKey: ["cart", userId],
    queryFn: () => getCartItems(userId),
    enabled: isAuthenticated,
  })

  const wishlistQuery = useQuery({
    queryKey: ["wishlist", userId],
    queryFn: () => getWishlistItems(userId),
    enabled: isAuthenticated,
  })

  const cartCount =
    cartQuery.data?.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  const wishlistCount = wishlistQuery.data?.length ?? 0

  const requireLogin = (path: string) => {
    if (!isAuthenticated) {
      toast.error("Please login first to continue")
      router.push(`/login?callbackUrl=${encodeURIComponent(path)}`)
      return
    }

    router.push(path)
  }

  const handleLogout = () => {
    setShowUserMenu(false)
    signOut({ callbackUrl: "/" })
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-6">
          <Link href="/" className="text-2xl font-bold text-primary">
            NovaCart
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/products"
              className="text-foreground transition-colors hover:text-primary"
            >
              Products
            </Link>

            <button
              type="button"
              onClick={() => requireLogin("/wishlist")}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent hover:text-primary"
              aria-label="Wishlist"
            >
              <Heart className="h-6 w-6" />

              {wishlistCount > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-semibold text-destructive-foreground">
                  {wishlistCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => requireLogin("/cart")}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent hover:text-primary"
              aria-label="Shopping cart"
            >
              <ShoppingCart className="h-6 w-6" />

              {cartCount > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground">
                  {cartCount}
                </span>
              ) : null}
            </button>

            <div className="relative">
              {isAuthenticated && session?.user ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowUserMenu((current) => !current)}
                    className="flex items-center gap-2 rounded-lg p-2 transition-colors hover:bg-accent"
                  >
                    {session.user.image ? (
                      <Image
                        src={session.user.image}
                        alt={session.user.name ?? "User avatar"}
                        width={32}
                        height={32}
                        className="h-8 w-8 rounded-full"
                      />
                    ) : (
                      <User className="h-6 w-6" />
                    )}
                  </button>

                  {showUserMenu ? (
                    <div className="absolute right-0 mt-2 w-48 rounded-lg border border-border bg-white py-1 shadow-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false)
                          router.push("/profile")
                        }}
                        className="flex w-full items-center gap-2 px-4 py-2 text-left transition-colors hover:bg-accent"
                      >
                        <User className="h-4 w-4" />
                        Profile
                      </button>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 px-4 py-2 text-left transition-colors hover:bg-accent"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  ) : null}
                </>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-primary/90"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
