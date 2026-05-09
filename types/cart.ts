import type { Product } from "./product"

export type CartItem = {
  id: string
  userId: string
  productId: string
  quantity: number
  product?: Product
}
