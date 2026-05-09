import type { Category } from "@/types/category"
import { Button } from "@/components/ui/Button"

type ProductFilterPanelProps = {
  categories: Category[]
  selectedCategories: string[]
  priceRange: [number, number]
  minRating: number
  onToggleCategory: (categoryId: string) => void
  onPriceRangeChange: (value: [number, number]) => void
  onRatingChange: (rating: number) => void
  onClearFilters: () => void
}

export function ProductFilterPanel({
  categories,
  selectedCategories,
  priceRange,
  minRating,
  onToggleCategory,
  onPriceRangeChange,
  onRatingChange,
  onClearFilters,
}: ProductFilterPanelProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 font-semibold">Categories</h3>
        <div className="space-y-2">
          {categories.map((category) => (
            <label
              key={category.id}
              className="flex cursor-pointer items-center gap-2"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category.id)}
                onChange={() => onToggleCategory(category.id)}
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-sm">{category.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-semibold">Price Range</h3>
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="1000"
            step="10"
            value={priceRange[1]}
            onChange={(event) =>
              onPriceRangeChange([0, Number(event.target.value)])
            }
            className="w-full"
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>${priceRange[0]}</span>
            <span>${priceRange[1]}</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-semibold">Minimum Rating</h3>
        <div className="space-y-2">
          {[4, 3, 2, 1, 0].map((rating) => (
            <label
              key={rating}
              className="flex cursor-pointer items-center gap-2"
            >
              <input
                type="radio"
                name="rating"
                checked={minRating === rating}
                onChange={() => onRatingChange(rating)}
                className="h-4 w-4 text-primary focus:ring-primary"
              />
              <span className="text-sm">
                {rating > 0 ? `${rating}+ stars` : "All"}
              </span>
            </label>
          ))}
        </div>
      </div>

      <Button variant="outline" onClick={onClearFilters} className="w-full">
        Clear Filters
      </Button>
    </div>
  )
}
