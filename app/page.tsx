"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Star, Clock, Users } from "lucide-react"
import Navigation from "@/components/navigation"
import BookingModal from "@/components/booking-modal"

interface Destination {
  id: number
  name: string
  description: string
  price: number
  duration: string
  max_people: number
  image_url: string
  location: string
  rating: number
}

// Sample destinations data
const sampleDestinations: Destination[] = [
  {
    id: 1,
    name: "Everest Base Camp Trek",
    description:
      "Experience the ultimate adventure with a trek to the base camp of the world's highest mountain. This challenging journey offers breathtaking views of the Himalayas.",
    price: 2500,
    duration: "14 days",
    max_people: 12,
    image_url: "/placeholder.svg?height=300&width=400&text=Everest+Base+Camp",
    location: "Khumbu Region",
    rating: 4.9,
  },
  {
    id: 2,
    name: "Annapurna Circuit Trek",
    description:
      "One of Nepal's most popular trekking routes, offering diverse landscapes from subtropical forests to high alpine terrain with stunning mountain views.",
    price: 1800,
    duration: "12 days",
    max_people: 15,
    image_url: "/placeholder.svg?height=300&width=400&text=Annapurna+Circuit",
    location: "Annapurna Region",
    rating: 4.8,
  },
  {
    id: 3,
    name: "Chitwan National Park Safari",
    description:
      "Explore Nepal's first national park and UNESCO World Heritage site. Spot rhinos, tigers, elephants, and over 500 bird species in their natural habitat.",
    price: 450,
    duration: "3 days",
    max_people: 20,
    image_url: "/placeholder.svg?height=300&width=400&text=Chitwan+Safari",
    location: "Chitwan District",
    rating: 4.6,
  },
  {
    id: 4,
    name: "Kathmandu Valley Cultural Tour",
    description:
      "Discover the rich cultural heritage of Nepal's capital with visits to ancient temples, palaces, and UNESCO World Heritage sites.",
    price: 200,
    duration: "2 days",
    max_people: 25,
    image_url: "/placeholder.svg?height=300&width=400&text=Kathmandu+Valley",
    location: "Kathmandu",
    rating: 4.4,
  },
  {
    id: 5,
    name: "Pokhara Lake Adventure",
    description:
      "Enjoy the serene beauty of Phewa Lake with boating, paragliding, and stunning views of the Annapurna range reflected in the crystal-clear waters.",
    price: 350,
    duration: "4 days",
    max_people: 18,
    image_url: "/placeholder.svg?height=300&width=400&text=Pokhara+Lake",
    location: "Pokhara",
    rating: 4.7,
  },
  {
    id: 6,
    name: "Langtang Valley Trek",
    description:
      "Trek through the beautiful Langtang Valley, known as the 'Valley of Glaciers', with close-up views of Langtang Lirung and rich Tamang culture.",
    price: 1200,
    duration: "8 days",
    max_people: 14,
    image_url: "/placeholder.svg?height=300&width=400&text=Langtang+Valley",
    location: "Langtang Region",
    rating: 4.5,
  },
]

export default function HomePage() {
  const [destinations, setDestinations] = useState<Destination[]>([])
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDestinations()
  }, [])

  const fetchDestinations = async () => {
    try {
      const response = await fetch("/api/destinations")
      if (response.ok) {
        const data = await response.json()
        setDestinations(data)
      } else {
        // Use sample data if API fails
        setDestinations(sampleDestinations)
      }
    } catch (error) {
      console.log("Using sample data due to API error:", error)
      setDestinations(sampleDestinations)
    } finally {
      setLoading(false)
    }
  }

  const handleBookNow = (destination: Destination) => {
    setSelectedDestination(destination)
    setIsBookingModalOpen(true)
  }

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading destinations...</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <section className="hero-gradient text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold mb-6">Discover Nepal's Beauty</h1>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Experience the majestic Himalayas, rich culture, and warm hospitality of Nepal. Book your adventure today
              and create memories that will last a lifetime.
            </p>
            <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100">
              Explore Destinations
            </Button>
          </div>
        </section>

        {/* Destinations Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Popular Destinations</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Choose from our carefully curated selection of Nepal's most breathtaking destinations
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {destinations.map((destination) => (
                <Card key={destination.id} className="card-solid overflow-hidden">
                  <div className="relative">
                    <img
                      src={destination.image_url || "/placeholder.svg"}
                      alt={destination.name}
                      className="w-full h-48 object-cover"
                    />
                    <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
                      {destination.duration}
                    </Badge>
                  </div>

                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl">{destination.name}</CardTitle>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{destination.rating}</span>
                      </div>
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span className="text-sm">{destination.location}</span>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <CardDescription className="mb-4 line-clamp-3">{destination.description}</CardDescription>

                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        <span>{destination.duration}</span>
                      </div>
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        <span>Max {destination.max_people}</span>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-primary">NPR {destination.price.toLocaleString()}</span>
                      <span className="text-muted-foreground text-sm ml-1">per person</span>
                    </div>
                    <Button onClick={() => handleBookNow(destination)}>Book Now</Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Choose Nepal Tourism</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                We provide exceptional service and unforgettable experiences
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Expert Guides</h3>
                <p className="text-muted-foreground">
                  Our experienced local guides ensure your safety and provide deep cultural insights
                </p>
              </div>

              <div className="text-center">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Best Value</h3>
                <p className="text-muted-foreground">
                  Competitive prices with no hidden costs and excellent value for money
                </p>
              </div>

              <div className="text-center">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Small Groups</h3>
                <p className="text-muted-foreground">
                  Intimate group sizes for personalized attention and better experiences
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Booking Modal */}
      {selectedDestination && (
        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={() => {
            setIsBookingModalOpen(false)
            setSelectedDestination(null)
          }}
          destination={selectedDestination}
        />
      )}
    </>
  )
}
