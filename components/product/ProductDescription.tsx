"use client"

import { useState } from "react"

type ProductDescriptionProps = {
  description: string
  maxLength?: number
}

export function ProductDescription({
  description,
  maxLength = 90,
}: ProductDescriptionProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const shouldShowToggle = description.length > maxLength

  const visibleDescription =
    isExpanded || !shouldShowToggle
      ? description
      : `${description.slice(0, maxLength)}...`

  return (
    <div className="mt-2 min-h-10 text-sm leading-5 text-muted">
      <p>{visibleDescription}</p>

      {shouldShowToggle ? (
        <button
          type="button"
          onClick={() => setIsExpanded((current) => !current)}
          className="mt-1 font-semibold text-primary hover:text-primary-hover"
        >
          {isExpanded ? "See less" : "See more"}
        </button>
      ) : null}
    </div>
  )
}
