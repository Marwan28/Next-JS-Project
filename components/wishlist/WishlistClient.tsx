"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { Heart } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { ProductCard } from "@/components/product/ProductCard"
import { getWishlistItems } from "@/lib/api/wishlist"
import type { Product } from "@/types/product"

type WishlistClientProps = {
  userId: string
}

function isProduct(product: Product | undefined): product is Product {
  return Boolean(product)
}

export function WishlistClient({ userId }: WishlistClientProps) {
  const wishlistQuery = useQuery({
    queryKey: ["wishlist", userId],
    queryFn: () => getWishlistItems(userId),
  })

  if (wishlistQuery.isLoading) {
    return (
      <div className="min-h-screen bg-background py-12 text-center">
        Loading wishlist...
      </div>
    )
  }

  if (wishlistQuery.isError) {
    return (
      <div className="min-h-screen bg-background py-12 text-center text-destructive">
        Failed to load wishlist
      </div>
    )
  }

  const products = (wishlistQuery.data ?? [])
    .map((item) => item.product)
    .filter(isProduct)

  if (products.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <Heart className="mx-auto mb-4 h-24 w-24 text-muted-foreground" />
          <h1 className="mb-2 text-2xl font-bold">Your wishlist is empty</h1>
          <p className="mb-6 text-muted-foreground">
            Save products you love and find them later
          </p>
          <Link href="/products">
            <Button>Browse Products</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold">Wishlist</h1>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  )
}
