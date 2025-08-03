import type { Destination } from "../supabase"

export function fuzzyFind(destinations: Destination[], query: string, threshold = 0.3): Destination[] {
  if (!query.trim()) return destinations

  const queryLower = query.toLowerCase()

  const results = destinations.map((destination) => {
    const searchText = `${destination.name} ${destination.description} ${destination.location}`.toLowerCase()
    const score = calculateFuzzyScore(searchText, queryLower)

    return {
      destination,
      score,
    }
  })

  return results
    .filter((result) => result.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .map((result) => result.destination)
}

function calculateFuzzyScore(text: string, query: string): number {
  if (text.includes(query)) {
    return 1.0 // Exact match gets highest score
  }

  // Calculate character-based similarity
  let matches = 0
  let queryIndex = 0

  for (let i = 0; i < text.length && queryIndex < query.length; i++) {
    if (text[i] === query[queryIndex]) {
      matches++
      queryIndex++
    }
  }

  const characterScore = matches / query.length

  // Calculate word-based similarity
  const textWords = text.split(" ")
  const queryWords = query.split(" ")
  let wordMatches = 0

  queryWords.forEach((queryWord) => {
    textWords.forEach((textWord) => {
      if (textWord.includes(queryWord) || queryWord.includes(textWord)) {
        wordMatches++
      }
    })
  })

  const wordScore = wordMatches / (queryWords.length * textWords.length)

  // Combine scores
  return characterScore * 0.6 + wordScore * 0.4
}
