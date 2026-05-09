"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { Heart, RotateCcw, Shield, Star, Truck } from "lucide-react"
import type { Product } from "@/types/product"
import { Button } from "@/components/ui/Button"
import { QuantitySelector } from "@/components/product/QuantitySelector"
import { ProductCard } from "@/components/product/ProductCard"
import { addOrUpdateCartItem } from "@/lib/api/cart"
import { getWishlistItems, toggleWishlistItem } from "@/lib/api/wishlist"

type ProductDetailClientProps = {
  product: Product
  relatedProducts: Product[]
}

type ProductTab = "description" | "reviews" | "shipping"

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: session } = useSession()
  const userId = session?.user.email || ""

  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState<ProductTab>("description")
  const [showFullDescription, setShowFullDescription] = useState(false)

  const wishlistQuery = useQuery({
    queryKey: ["wishlist", userId],
    queryFn: () => getWishlistItems(userId),
    enabled: Boolean(userId),
  })

  const isInWishlist = Boolean(
    wishlistQuery.data?.some((item) => item.productId === product.id)
  )

  const addToCartMutation = useMutation({
    mutationFn: () =>
      addOrUpdateCartItem({
        userId,
        productId: product.id,
        quantity,
      }),
    onSuccess: () => {
      toast.success(`Added ${quantity} item(s) to cart`)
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

  const requireLogin = () => {
    toast.error("Please login first to continue")
    router.push(
      `/login?callbackUrl=${encodeURIComponent(`/products/${product.id}`)}`
    )
  }

  const handleAddToCart = () => {
    if (addToCartMutation.isPending) return
    if (!session?.user || !userId) {
      requireLogin()
      return
    }

    addToCartMutation.mutate()
  }

  const handleWishlistToggle = () => {
    if (!session?.user || !userId) {
      requireLogin()
      return
    }

    wishlistMutation.mutate()
  }

  const shouldTruncate = product.description.length > 200

  const displayedDescription =
    showFullDescription || !shouldTruncate
      ? product.description
      : `${product.description.slice(0, 200)}...`

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-6 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          {" / "}
          <Link href="/products" className="hover:text-primary">
            Products
          </Link>
          {" / "}
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="mb-16 grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div>
            <div className="mb-4 aspect-square overflow-hidden rounded-lg bg-muted">
              <Image
                src={product.images[selectedImage]}
                alt={product.name}
                width={700}
                height={700}
                className="h-full w-full object-cover"
                priority
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              {product.images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square overflow-hidden rounded-lg border-2 ${
                    selectedImage === index
                      ? "border-primary"
                      : "border-transparent"
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    width={160}
                    height={160}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h1 className="mb-4 text-3xl font-bold">{product.name}</h1>

            <div className="mb-4 flex items-center gap-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    className={`h-5 w-5 ${
                      index < Math.floor(product.rating)
                        ? "fill-warning text-warning"
                        : "text-muted"
                    }`}
                  />
                ))}
                <span className="ml-2">{product.rating}</span>
              </div>
              <span className="text-muted-foreground">
                ({product.reviewCount} reviews)
              </span>
            </div>

            <div className="mb-6 flex items-center gap-3">
              <span className="text-3xl font-bold">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice ? (
                <>
                  <span className="text-xl text-muted-foreground line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                  <span className="rounded bg-destructive px-2 py-1 text-sm text-destructive-foreground">
                    Save ${(product.originalPrice - product.price).toFixed(2)}
                  </span>
                </>
              ) : null}
            </div>

            <div
              className={`mb-6 ${
                product.stock > 0 ? "text-success" : "text-destructive"
              }`}
            >
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </div>

            <div className="mb-6 space-y-4">
              <h3 className="font-semibold">Key Features:</h3>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                {product.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>

            <div className="mb-6 flex items-center gap-4">
              <QuantitySelector
                value={quantity}
                onChange={setQuantity}
                max={product.stock}
              />

              <Button
                onClick={handleAddToCart}
                disabled={product.stock === 0 || addToCartMutation.isPending}
                loading={addToCartMutation.isPending}
                className="flex-1"
              >
                Add to Cart
              </Button>

              <button
                type="button"
                onClick={handleWishlistToggle}
                disabled={wishlistMutation.isPending}
                className={`rounded-lg border-2 p-3 transition-colors disabled:opacity-60 ${
                  isInWishlist
                    ? "border-destructive text-destructive"
                    : "border-border hover:border-primary"
                }`}
                aria-label={
                  isInWishlist ? "Remove from wishlist" : "Add to wishlist"
                }
              >
                <Heart
                  className="h-6 w-6"
                  fill={isInWishlist ? "currentColor" : "none"}
                />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-border pt-6">
              <div className="text-center">
                <Truck className="mx-auto mb-2 h-6 w-6 text-primary" />
                <p className="text-sm font-medium">Free Shipping</p>
                <p className="text-xs text-muted-foreground">Orders over $50</p>
              </div>
              <div className="text-center">
                <Shield className="mx-auto mb-2 h-6 w-6 text-primary" />
                <p className="text-sm font-medium">Secure Payment</p>
                <p className="text-xs text-muted-foreground">100% protected</p>
              </div>
              <div className="text-center">
                <RotateCcw className="mx-auto mb-2 h-6 w-6 text-primary" />
                <p className="text-sm font-medium">Easy Returns</p>
                <p className="text-xs text-muted-foreground">30-day policy</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-16">
          <div className="mb-6 border-b border-border">
            <div className="flex gap-8">
              {(["description", "reviews", "shipping"] as ProductTab[]).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`pb-4 capitalize ${
                      activeTab === tab
                        ? "border-b-2 border-primary text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>

          {activeTab === "description" ? (
            <div>
              <p className="mb-4 text-muted-foreground">
                {displayedDescription}
              </p>
              {shouldTruncate ? (
                <button
                  type="button"
                  onClick={() =>
                    setShowFullDescription((current) => !current)
                  }
                  className="text-primary hover:underline"
                >
                  {showFullDescription ? "Show less" : "Read more"}
                </button>
              ) : null}
            </div>
          ) : null}

          {activeTab === "reviews" ? (
            <p className="text-muted-foreground">
              Based on {product.reviewCount} reviews. Customer reviews coming
              soon...
            </p>
          ) : null}

          {activeTab === "shipping" ? (
            <div className="space-y-4 text-muted-foreground">
              <p>Free standard shipping on orders over $50.</p>
              <p>Standard: 5-7 business days. Express: 2-3 business days.</p>
              <p>30-day return policy.</p>
            </div>
          ) : null}
        </div>

        {relatedProducts.length > 0 ? (
          <section>
            <h2 className="mb-6 text-2xl font-bold">Related Products</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
