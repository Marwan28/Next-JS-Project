"use client"

import Image from "next/image"
import Link from "next/link"
import { Heart, ShoppingCart, Star } from "lucide-react"
import toast from "react-hot-toast"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import type { Product } from "@/types/product"
import { Button } from "@/components/ui/Button"
import { addOrUpdateCartItem } from "@/lib/api/cart"
import { getWishlistItems, toggleWishlistItem } from "@/lib/api/wishlist"

type ProductCardProps = {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: session } = useSession()

  const userId = session?.user.email || ""

  const wishlistQuery = useQuery({
    queryKey: ["wishlist", userId],
    queryFn: () => getWishlistItems(userId),
    enabled: Boolean(userId),
  })

  const isInWishlist = Boolean(
    wishlistQuery.data?.some((item) => item.productId === product.id)
  )

  const requireLogin = () => {
    toast.error("Please login first to continue")
    router.push(
      `/login?callbackUrl=${encodeURIComponent(`/products/${product.id}`)}`
    )
  }

  const addToCartMutation = useMutation({
    mutationFn: () =>
      addOrUpdateCartItem({
        userId,
        productId: product.id,
        quantity: 1,
      }),
    onSuccess: () => {
      toast.success("Added to cart")
      queryClient.invalidateQueries({ queryKey: ["cart", userId] })
    },
  })

  const wishlistMutation = useMutation({
    mutationFn: () =>
      toggleWishlistItem({
        userId,
        productId: product.id,
      }),
    onSuccess: (result) => {
      toast.success(
        result === "added" ? "Added to wishlist" : "Removed from wishlist"
      )

      queryClient.invalidateQueries({ queryKey: ["wishlist", userId] })
    },
  })

  const handleWishlistClick = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (!session?.user || !userId) {
      requireLogin()
      return
    }

    wishlistMutation.mutate()
  }

  const handleAddToCart = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (addToCartMutation.isPending) return

    if (!session?.user || !userId) {
      requireLogin()
      return
    }

    addToCartMutation.mutate()
  }

  return (
    <Link
      href={`/products/${product.id}`}
      className="group block overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={product.image}
          alt={product.name}
          width={600}
          height={600}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        <button
          type="button"
          onClick={handleWishlistClick}
          disabled={wishlistMutation.isPending}
          className={`absolute right-3 top-3 rounded-full bg-white/90 p-2 backdrop-blur-sm transition-colors hover:bg-white disabled:opacity-60 ${
            isInWishlist
              ? "text-destructive"
              : "text-muted-foreground hover:text-destructive"
          }`}
          aria-label={
            isInWishlist ? "Remove from wishlist" : "Add to wishlist"
          }
        >
          <Heart
            className="h-5 w-5"
            fill={isInWishlist ? "currentColor" : "none"}
          />
        </button>

        {product.originalPrice ? (
          <div className="absolute left-3 top-3 rounded bg-destructive px-2 py-1 text-sm text-destructive-foreground">
            Sale
          </div>
        ) : null}
      </div>

      <div className="p-4">
        <h3 className="mb-1 line-clamp-2 font-medium text-foreground transition-colors group-hover:text-primary">
          {product.name}
        </h3>

        <div className="mb-2 flex items-center gap-1">
          <Star className="h-4 w-4 fill-warning text-warning" />
          <span className="text-sm">{product.rating}</span>
          <span className="text-sm text-muted-foreground">
            ({product.reviewCount})
          </span>
        </div>

        <div className="mb-3 flex items-center gap-2">
          <span className="text-lg font-semibold text-foreground">
            ${product.price.toFixed(2)}
          </span>

          {product.originalPrice ? (
            <span className="text-sm text-muted-foreground line-through">
              ${product.originalPrice.toFixed(2)}
            </span>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-sm ${
              product.stock > 0 ? "text-success" : "text-destructive"
            }`}
          >
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </span>

          <Button
            size="sm"
            onClick={handleAddToCart}
            disabled={product.stock === 0 || addToCartMutation.isPending}
            loading={addToCartMutation.isPending}
            className="ml-auto"
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Link>
  )
}
