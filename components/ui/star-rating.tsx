"use client"

import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface StarRatingProps {
  value: number | null
  onChange: (value: number) => void
  max?: number
  disabled?: boolean
  size?: "sm" | "md" | "lg"
}

export function StarRating({ value, onChange, max = 5, disabled = false, size = "md" }: StarRatingProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  }

  return (
    <div className="flex gap-1">
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => !disabled && onChange(star)}
          disabled={disabled}
          className={cn(
            "transition-all hover:scale-110",
            disabled && "cursor-not-allowed opacity-50",
            !disabled && "cursor-pointer",
          )}
        >
          <Star
            className={cn(
              sizeClasses[size],
              value && star <= value ? "fill-yellow-400 text-yellow-400" : "text-gray-300",
            )}
          />
        </button>
      ))}
    </div>
  )
}
