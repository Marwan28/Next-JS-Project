import { notFound } from "next/navigation"
import { getProductById, getProductsByCategory } from "@/lib/api/products"
import { ProductDetailClient } from "@/components/product/ProductDetailClient"

type ProductDetailPageProps = {
  params: Promise<{
    id: string
  }>
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params

  const product = await getProductById(id)

  if (!product) {
    notFound()
  }

  const relatedProducts = (await getProductsByCategory(product.category))
    .filter((item) => item.id !== product.id)
    .slice(0, 4)

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
    />
  )
}
