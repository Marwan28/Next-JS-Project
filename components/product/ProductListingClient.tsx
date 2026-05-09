"use client"

import { useMemo, useState } from "react"
import { Filter, Search, X } from "lucide-react"
import type { Category } from "@/types/category"
import type { Product } from "@/types/product"
import { Button } from "@/components/ui/Button"
import { ProductCard } from "@/components/product/ProductCard"
import { ProductFilterPanel } from "@/components/product/ProductFilterPanel"

type SortOption = "featured" | "price-asc" | "price-desc" | "rating"

type ProductListingClientProps = {
  products: Product[]
  categories: Category[]
  initialCategory?: string
}

export function ProductListingClient({
  products,
  categories,
  initialCategory,
}: ProductListingClientProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  )
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000])
  const [minRating, setMinRating] = useState(0)
  const [sortBy, setSortBy] = useState<SortOption>("featured")
  const [showFilters, setShowFilters] = useState(false)

  const filteredProducts = useMemo(() => {
    let result = [...products]

    const normalizedSearch = searchTerm.trim().toLowerCase()

    if (normalizedSearch) {
      result = result.filter((product) => {
        const categoryName =
          categories.find((category) => category.id === product.category)
            ?.name ?? ""

        const searchableText = [
          product.name,
          product.description,
          product.category,
          categoryName,
          ...product.features,
        ]
          .join(" ")
          .toLowerCase()

        return searchableText.includes(normalizedSearch)
      })
    }

    if (selectedCategories.length > 0) {
      result = result.filter((product) =>
        selectedCategories.includes(product.category)
      )
    }

    result = result.filter(
      (product) =>
        product.price >= priceRange[0] && product.price <= priceRange[1]
    )

    result = result.filter((product) => product.rating >= minRating)

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price)
        break
      case "price-desc":
        result.sort((a, b) => b.price - a.price)
        break
      case "rating":
        result.sort((a, b) => b.rating - a.rating)
        break
      default:
        break
    }

    return result
  }, [
    products,
    categories,
    searchTerm,
    selectedCategories,
    priceRange,
    minRating,
    sortBy,
  ])

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId]
    )
  }

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedCategories([])
    setPriceRange([0, 1000])
    setMinRating(0)
    setSortBy("featured")
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="mt-1 text-muted-foreground">
            {filteredProducts.length} products found
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xl">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by product, category, or feature..."
              className="h-12 w-full rounded-xl border border-border bg-white pl-12 pr-4 text-base outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              className="h-12 rounded-xl border border-border bg-white px-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>

            <button
              type="button"
              onClick={() => setShowFilters((current) => !current)}
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-white hover:bg-accent lg:hidden"
              aria-label="Open filters"
            >
              <Filter className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          <aside
            className={`${
              showFilters
                ? "fixed inset-0 z-50 overflow-y-auto bg-white p-6"
                : "hidden"
            } lg:static lg:block lg:w-64 lg:shrink-0`}
          >
            {showFilters ? (
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="absolute right-4 top-4 rounded-lg p-2 hover:bg-accent lg:hidden"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            ) : null}

            <ProductFilterPanel
              categories={categories}
              selectedCategories={selectedCategories}
              priceRange={priceRange}
              minRating={minRating}
              onToggleCategory={toggleCategory}
              onPriceRangeChange={setPriceRange}
              onRatingChange={setMinRating}
              onClearFilters={clearFilters}
            />
          </aside>

          <section className="flex-1">
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-white py-16 text-center">
                <p className="mb-4 text-lg text-muted-foreground">
                  No products found matching your search or filters
                </p>
                <Button onClick={clearFilters}>Clear Search & Filters</Button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
