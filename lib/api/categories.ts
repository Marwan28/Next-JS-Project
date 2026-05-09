import type { Category } from "@/types/category"
import { api } from "./config"

export async function getCategories(): Promise<Category[]> {
  const response = await api.get<Category[]>("/categories")
  return response.data
}

export async function getCategoryById(id: string): Promise<Category | null> {
  const response = await api.get<Category[]>("/categories", {
    params: { id },
  })

  return response.data[0] ?? null
}
