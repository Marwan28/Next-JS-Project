import Image from "next/image"
import Link from "next/link"
import type { Category } from "@/types/category"

type CategoryCardProps = {
  category: Category
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/products?category=${category.id}`}
      className="group overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-lg"
    >
      <div className="aspect-video overflow-hidden bg-muted">
        <Image
          src={category.image}
          alt={category.name}
          width={400}
          height={260}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-foreground transition-colors group-hover:text-primary">
          {category.name}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {category.productCount} products
        </p>
      </div>
    </Link>
  )
}
