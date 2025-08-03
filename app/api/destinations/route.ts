import { NextResponse } from "next/server"
import { getDestinations } from "@/lib/database"

// Sample fallback data
const sampleDestinations = [
  {
    id: 1,
    name: "Everest Base Camp Trek",
    description:
      "Experience the ultimate adventure with a trek to Everest Base Camp. This iconic journey takes you through stunning landscapes, Sherpa villages, and offers breathtaking views of the world's highest peaks.",
    price: 1200,
    duration: "14 days",
    location: "Khumbu, Nepal",
    image_url: "/placeholder.svg?height=300&width=400&text=Everest+Base+Camp",
    features: ["Mountain Views", "Cultural Experience", "Adventure Trek", "Professional Guide"],
    rating: 4.8,
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Annapurna Circuit Trek",
    description:
      "Classic trek through diverse landscapes and cultures. Journey through rhododendron forests, alpine meadows, and traditional villages while experiencing the hospitality of local communities.",
    price: 800,
    duration: "12 days",
    location: "Annapurna, Nepal",
    image_url: "/placeholder.svg?height=300&width=400&text=Annapurna+Circuit",
    features: ["Diverse Landscapes", "Cultural Villages", "Mountain Pass", "Tea Houses"],
    rating: 4.6,
    created_at: new Date().toISOString(),
  },
  {
    id: 3,
    name: "Chitwan National Park Safari",
    description:
      "Explore Nepal's first national park and UNESCO World Heritage site. Spot rhinos, tigers, elephants, and over 500 bird species in this incredible wildlife sanctuary.",
    price: 300,
    duration: "3 days",
    location: "Chitwan, Nepal",
    image_url: "/placeholder.svg?height=300&width=400&text=Chitwan+Safari",
    features: ["Wildlife Safari", "Jungle Walk", "Canoe Ride", "Cultural Show"],
    rating: 4.5,
    created_at: new Date().toISOString(),
  },
  {
    id: 4,
    name: "Kathmandu Valley Tour",
    description:
      "Discover the rich cultural heritage of Nepal's capital. Visit ancient temples, palaces, and UNESCO World Heritage sites while experiencing the vibrant local culture.",
    price: 150,
    duration: "2 days",
    location: "Kathmandu, Nepal",
    image_url: "/placeholder.svg?height=300&width=400&text=Kathmandu+Valley",
    features: ["Heritage Sites", "Ancient Temples", "Local Markets", "Cultural Tour"],
    rating: 4.3,
    created_at: new Date().toISOString(),
  },
  {
    id: 5,
    name: "Pokhara Lake District",
    description:
      "Relax by the serene Phewa Lake with stunning views of the Annapurna range. Enjoy boating, paragliding, and exploring caves in this beautiful lakeside city.",
    price: 200,
    duration: "3 days",
    location: "Pokhara, Nepal",
    image_url: "/placeholder.svg?height=300&width=400&text=Pokhara+Lake",
    features: ["Lake Activities", "Mountain Views", "Adventure Sports", "Peaceful Setting"],
    rating: 4.4,
    created_at: new Date().toISOString(),
  },
  {
    id: 6,
    name: "Langtang Valley Trek",
    description:
      "Trek through the beautiful Langtang Valley, known as the 'Valley of Glaciers'. Experience stunning mountain views, traditional Tamang culture, and pristine alpine forests.",
    price: 600,
    duration: "8 days",
    location: "Langtang, Nepal",
    image_url: "/placeholder.svg?height=300&width=400&text=Langtang+Valley",
    features: ["Glacier Views", "Tamang Culture", "Alpine Forests", "Mountain Trek"],
    rating: 4.7,
    created_at: new Date().toISOString(),
  },
]

export async function GET() {
  try {
    const destinations = await getDestinations()

    // If database returns empty or fails, use sample data
    if (!destinations || destinations.length === 0) {
      console.log("Using sample destinations data")
      return NextResponse.json(sampleDestinations)
    }

    return NextResponse.json(destinations)
  } catch (error) {
    console.error("Error fetching destinations:", error)
    // Return sample data as fallback
    return NextResponse.json(sampleDestinations)
  }
}
