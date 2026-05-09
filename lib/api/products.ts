import type { Product } from "@/types/product"
import { api } from "./config"

export type ProductFilters = {
  category?: string
  minPrice?: number
  maxPrice?: number
  minRating?: number
  sort?: "featured" | "price-asc" | "price-desc" | "rating"
}

export async function getProducts(): Promise<Product[]> {
  const response = await api.get<Product[]>("/products")
  return response.data
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const response = await api.get<Product[]>("/products")
  return response.data.slice(0, 8)
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const response = await api.get<Product>(`/products/${id}`)
    return response.data
  } catch {
    return null
  }
}

export async function getProductsByCategory(
  category: string
): Promise<Product[]> {
  const response = await api.get<Product[]>("/products", {
    params: { category },
  })

  return response.data
}

export async function getFilteredProducts(
  filters: ProductFilters
): Promise<Product[]> {
  const response = await api.get<Product[]>("/products", {
    params: {
      category: filters.category,
    },
  })

  let products = response.data

  if (filters.minPrice !== undefined) {
    products = products.filter((product) => product.price >= filters.minPrice!)
  }

  if (filters.maxPrice !== undefined) {
    products = products.filter((product) => product.price <= filters.maxPrice!)
  }

  if (filters.minRating !== undefined) {
    products = products.filter((product) => product.rating >= filters.minRating!)
  }

  switch (filters.sort) {
    case "price-asc":
      products = [...products].sort((a, b) => a.price - b.price)
      break
    case "price-desc":
      products = [...products].sort((a, b) => b.price - a.price)
      break
    case "rating":
      products = [...products].sort((a, b) => b.rating - a.rating)
      break
    default:
      break
  }

  return products
}
