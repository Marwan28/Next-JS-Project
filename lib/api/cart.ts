import type { CartItem } from "@/types/cart"
import type { Product } from "@/types/product"
import { api } from "./config"

async function normalizeCartItems(items: CartItem[]): Promise<CartItem[]> {
  const groups = new Map<string, CartItem[]>()

  for (const item of items) {
    const productId = String(item.productId)
    const currentItems = groups.get(productId) ?? []
    groups.set(productId, [...currentItems, item])
  }

  const normalizedItems: CartItem[] = []

  for (const group of groups.values()) {
    if (group.length === 1) {
      normalizedItems.push(group[0])
      continue
    }

    const [firstItem, ...duplicatedItems] = group

    const totalQuantity = group.reduce((sum, item) => {
      return sum + item.quantity
    }, 0)

    const updatedResponse = await api.patch<CartItem>(
      `/cartItems/${firstItem.id}`,
      {
        quantity: totalQuantity,
      }
    )

    await Promise.all(
      duplicatedItems.map((item) => api.delete(`/cartItems/${item.id}`))
    )

    normalizedItems.push(updatedResponse.data)
  }

  return normalizedItems
}

export async function getCartItems(userId: string): Promise<CartItem[]> {
  const [cartResponse, productsResponse] = await Promise.all([
    api.get<CartItem[]>("/cartItems", {
      params: { userId },
    }),
    api.get<Product[]>("/products"),
  ])

  const normalizedCart = await normalizeCartItems(cartResponse.data)
  const products = productsResponse.data

  return normalizedCart.map((item) => ({
    ...item,
    product: products.find(
      (product) => String(product.id) === String(item.productId)
    ),
  }))
}

export async function getCartItemByProduct(
  userId: string,
  productId: string
): Promise<CartItem | null> {
  const response = await api.get<CartItem[]>("/cartItems", {
    params: { userId },
  })

  const matchingItems = response.data.filter(
    (item) => String(item.productId) === String(productId)
  )

  if (matchingItems.length === 0) {
    return null
  }

  const normalizedItems = await normalizeCartItems(matchingItems)

  return normalizedItems[0] ?? null
}

export async function addOrUpdateCartItem(params: {
  userId: string
  productId: string
  quantity: number
}): Promise<CartItem> {
  const existingItem = await getCartItemByProduct(
    params.userId,
    params.productId
  )

  if (existingItem) {
    const response = await api.patch<CartItem>(`/cartItems/${existingItem.id}`, {
      quantity: existingItem.quantity + params.quantity,
    })

    return response.data
  }

  const response = await api.post<CartItem>("/cartItems", {
    id: crypto.randomUUID(),
    userId: params.userId,
    productId: String(params.productId),
    quantity: params.quantity,
  })

  return response.data
}

export async function updateCartItemQuantity(
  id: string,
  quantity: number
): Promise<CartItem> {
  const response = await api.patch<CartItem>(`/cartItems/${id}`, {
    quantity,
  })

  return response.data
}

export async function removeCartItem(id: string): Promise<void> {
  await api.delete(`/cartItems/${id}`)
}
