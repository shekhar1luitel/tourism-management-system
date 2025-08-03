import type { Destination } from "../supabase"

export function bubbleSort(
  destinations: Destination[],
  sortBy: "price" | "rating" | "duration_days" = "price",
  ascending = true,
): Destination[] {
  const arr = [...destinations]
  const n = arr.length

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      const current = arr[j][sortBy]
      const next = arr[j + 1][sortBy]

      const shouldSwap = ascending ? current > next : current < next

      if (shouldSwap) {
        // Swap elements
        const temp = arr[j]
        arr[j] = arr[j + 1]
        arr[j + 1] = temp
      }
    }
  }

  return arr
}
