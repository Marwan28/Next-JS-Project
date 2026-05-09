import { getCategories } from "@/lib/api/categories"
import { getProducts } from "@/lib/api/products"
import { ProductListingClient } from "@/components/product/ProductListingClient"

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string
  }>
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams

  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ])

  return (
    <ProductListingClient
      products={products}
      categories={categories}
      initialCategory={params.category}
    />
  )
}
