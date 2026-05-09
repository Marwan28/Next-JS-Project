export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"

export type OrderItem = {
  productId: string
  productName: string
  quantity: number
  price: number
  image: string
}

export type Order = {
  id: string
  userId: string
  date: string
  status: OrderStatus
  total: number
  items: OrderItem[]
}
