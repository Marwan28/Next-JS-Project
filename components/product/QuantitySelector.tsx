"use client"

import { Minus, Plus } from "lucide-react"

type QuantitySelectorProps = {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  size?: "sm" | "md"
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  size = "md",
}: QuantitySelectorProps) {
  const buttonSize = size === "sm" ? "h-8 w-8" : "h-10 w-10"
  const valueSize = size === "sm" ? "min-w-8 text-sm" : "min-w-10"

  const decrease = () => {
    onChange(Math.max(min, value - 1))
  }

  const increase = () => {
    onChange(Math.min(max, value + 1))
  }

  return (
    <div className="inline-flex items-center rounded-lg border border-border bg-card">
      <button
        type="button"
        onClick={decrease}
        disabled={value <= min}
        className={`${buttonSize} flex items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Minus className="h-4 w-4" />
      </button>

      <span
        className={`${valueSize} flex items-center justify-center font-medium text-foreground`}
      >
        {value}
      </span>

      <button
        type="button"
        onClick={increase}
        disabled={value >= max}
        className={`${buttonSize} flex items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}
