import type { Order } from "@/types/order"
import { api } from "./config"

export async function getOrders(): Promise<Order[]> {
  const response = await api.get<Order[]>("/orders")
  return response.data
}

export async function getOrdersByUserEmail(userEmail: string): Promise<Order[]> {
  const response = await api.get<Order[]>("/orders", {
    params: { userId: userEmail },
  })

  return response.data
}

export async function createOrder(order: Order): Promise<Order> {
  const response = await api.post<Order>("/orders", order)
  return response.data
}
