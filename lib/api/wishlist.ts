import type { Product } from "@/types/product"
import type { WishlistItem } from "@/types/wishlist"
import { api } from "./config"

export async function getWishlistItems(
  userId: string
): Promise<WishlistItem[]> {
  const [wishlistResponse, productsResponse] = await Promise.all([
    api.get<WishlistItem[]>("/wishlistItems", {
      params: { userId },
    }),
    api.get<Product[]>("/products"),
  ])

  const products = productsResponse.data

  return wishlistResponse.data.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId),
  }))
}

export async function addWishlistItem(params: {
  userId: string
  productId: string
}): Promise<WishlistItem> {
  const response = await api.post<WishlistItem>("/wishlistItems", {
    id: crypto.randomUUID(),
    userId: params.userId,
    productId: params.productId,
  })

  return response.data
}

export async function removeWishlistItem(id: string): Promise<void> {
  await api.delete(`/wishlistItems/${id}`)
}

export async function toggleWishlistItem(params: {
  userId: string
  productId: string
}): Promise<"added" | "removed"> {
  const wishlist = await getWishlistItems(params.userId)

  const matchingItems = wishlist.filter(
    (item) => item.productId === params.productId
  )

  if (matchingItems.length > 0) {
    await Promise.all(matchingItems.map((item) => removeWishlistItem(item.id)))
    return "removed"
  }

  await addWishlistItem(params)
  return "added"
}
