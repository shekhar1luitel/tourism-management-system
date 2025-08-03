"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Star, Clock, Users, Search, Filter } from "lucide-react"
import Navigation from "@/components/navigation"
import BookingModal from "@/components/booking-modal"

interface Destination {
  id: number
  name: string
  description: string
  price: number
  duration_days: number
  max_people: number
  image_url: string
  location: string
  rating: number
}

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([])
  const [filteredDestinations, setFilteredDestinations] = useState<Destination[]>([])
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [priceFilter, setPriceFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState("all")

  useEffect(() => {
    fetchDestinations()
  }, [])

  useEffect(() => {
    filterDestinations()
  }, [searchTerm, priceFilter, locationFilter, destinations])

  const fetchDestinations = async () => {
    try {
      const response = await fetch("/api/destinations")
      if (response.ok) {
        const data = await response.json()
        setDestinations(data)
      }
    } catch (error) {
      console.error("Error fetching destinations:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterDestinations = () => {
    let filtered = destinations

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (destination) =>
          destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          destination.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          destination.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Price filter
    if (priceFilter !== "all") {
      filtered = filtered.filter((destination) => {
        switch (priceFilter) {
          case "budget":
            return destination.price <= 500
          case "mid":
            return destination.price > 500 && destination.price <= 1500
          case "luxury":
            return destination.price > 1500
          default:
            return true
        }
      })
    }

    // Location filter
    if (locationFilter !== "all") {
      filtered = filtered.filter((destination) =>
        destination.location.toLowerCase().includes(locationFilter.toLowerCase()),
      )
    }

    setFilteredDestinations(filtered)
  }

  const handleBookNow = (destination: Destination) => {
    setSelectedDestination(destination)
    setIsBookingModalOpen(true)
  }

  const getUniqueLocations = () => {
    const locations = destinations.map((d) => d.location)
    return [...new Set(locations)]
  }

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading destinations...</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900">Explore Destinations</h1>
            <p className="text-gray-600 mt-2">Discover amazing places and book your next adventure</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="Search destinations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white border-gray-300"
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <Select value={priceFilter} onValueChange={setPriceFilter}>
                  <SelectTrigger className="w-40 bg-white border-gray-300">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Price Range" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-gray-200">
                    <SelectItem value="all">All Prices</SelectItem>
                    <SelectItem value="budget">Budget (&lt;=$500)</SelectItem>
                    <SelectItem value="mid">Mid-range ($500-$1500)</SelectItem>
                    <SelectItem value="luxury">Luxury (&gt;$1500)</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger className="w-40 bg-white border-gray-300">
                    <MapPin className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Location" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-gray-200">
                    <SelectItem value="all">All Locations</SelectItem>
                    {getUniqueLocations().map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="mb-6">
            <p className="text-gray-600">
              Showing {filteredDestinations.length} of {destinations.length} destinations
            </p>
          </div>

          {/* Destinations Grid */}
          {filteredDestinations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredDestinations.map((destination) => (
                <Card key={destination.id} className="bg-white border-0 shadow-lg card-hover overflow-hidden">
                  <div className="relative">
                    <img
                      src={destination.image_url || "/placeholder.svg"}
                      alt={destination.name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-white text-gray-900 shadow-sm">{destination.duration_days} days</Badge>
                    </div>
                    <div className="absolute bottom-4 left-4">
                      <div className="flex items-center bg-black bg-opacity-50 text-white px-2 py-1 rounded">
                        <Star className="h-4 w-4 text-yellow-400 mr-1" />
                        <span className="text-sm font-medium">{destination.rating}</span>
                      </div>
                    </div>
                  </div>

                  <CardHeader className="pb-3">
                    <CardTitle className="text-xl font-bold text-gray-900">{destination.name}</CardTitle>
                    <CardDescription className="flex items-center text-gray-600">
                      <MapPin className="h-4 w-4 mr-1" />
                      {destination.location}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="pt-0">
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">{destination.description}</p>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center text-sm text-gray-500">
                        <Clock className="h-4 w-4 mr-1" />
                        {destination.duration_days} days
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Users className="h-4 w-4 mr-1" />
                        Max {destination.max_people}
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="pt-0">
                    <div className="flex items-center justify-between w-full">
                      <div>
                        <div className="text-2xl font-bold text-blue-600">${destination.price}</div>
                        <div className="text-sm text-gray-500">per person</div>
                      </div>
                      <Button
                        onClick={() => handleBookNow(destination)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6"
                      >
                        Book Now
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No destinations found</h3>
              <p className="text-gray-600">Try adjusting your search criteria or filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {selectedDestination && (
        <BookingModal
          destination={selectedDestination}
          isOpen={isBookingModalOpen}
          onClose={() => {
            setIsBookingModalOpen(false)
            setSelectedDestination(null)
          }}
        />
      )}
    </>
  )
}
