"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Users, MapPin, Clock, DollarSign } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"

interface Destination {
  id: number
  name: string
  description: string
  price: number
  duration_days?: number
  duration?: string
  max_people?: number
  image_url: string
  location: string
  rating: number
}

interface BookingModalProps {
  destination: Destination
  isOpen: boolean
  onClose: () => void
}

export default function BookingModal({ destination, isOpen, onClose }: BookingModalProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    customerName: user?.name || "",
    customerEmail: user?.email || "",
    customerPhone: "",
    travelDate: undefined as Date | undefined,
    guests: 1,
    specialRequests: "",
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === "guests" ? Number.parseInt(value) || 1 : value,
    }))
  }

  const handleDateSelect = (date: Date | undefined) => {
    setFormData((prev) => ({ ...prev, travelDate: date }))
  }

  const calculateTotal = () => {
    return destination.price * formData.guests
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to make a booking.",
        variant: "destructive",
      })
      return
    }

    if (!formData.travelDate) {
      toast({
        title: "Date Required",
        description: "Please select a travel date.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const bookingData = {
        destination_id: destination.id,
        customer_name: formData.customerName,
        customer_email: formData.customerEmail,
        customer_phone: formData.customerPhone,
        travel_date: format(formData.travelDate, "yyyy-MM-dd"),
        guests: formData.guests,
        total_amount: calculateTotal(),
        special_requests: formData.specialRequests,
      }

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),
      })

      if (response.ok) {
        toast({
          title: "Booking Successful!",
          description: "Your booking has been submitted. We'll contact you soon with confirmation details.",
        })
        onClose()
      } else {
        throw new Error("Booking failed")
      }
    } catch (error) {
      console.error("Booking error:", error)
      toast({
        title: "Booking Failed",
        description: "There was an error processing your booking. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const duration = destination.duration_days ? `${destination.duration_days} days` : destination.duration || "N/A"
  const maxPeople = destination.max_people || 20

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle className="text-2xl text-gray-900">Book Your Adventure</DialogTitle>
          <DialogDescription className="text-gray-600">
            Complete the form below to book your trip to {destination.name}
          </DialogDescription>
        </DialogHeader>

        {/* Destination Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="flex items-start space-x-4">
            <img
              src={destination.image_url || "/placeholder.svg"}
              alt={destination.name}
              className="w-20 h-16 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{destination.name}</h3>
              <div className="flex items-center text-sm text-gray-600 mt-1 space-x-4">
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  {destination.location}
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  {duration}
                </div>
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  Max {maxPeople}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">${destination.price}</div>
              <div className="text-sm text-gray-500">per person</div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">Personal Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="customerName" className="text-gray-700">
                  Full Name *
                </Label>
                <Input
                  id="customerName"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  placeholder="Your full name"
                  required
                  className="bg-white border-gray-300"
                />
              </div>
              <div>
                <Label htmlFor="customerEmail" className="text-gray-700">
                  Email Address *
                </Label>
                <Input
                  id="customerEmail"
                  name="customerEmail"
                  type="email"
                  value={formData.customerEmail}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  required
                  className="bg-white border-gray-300"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="customerPhone" className="text-gray-700">
                Phone Number *
              </Label>
              <Input
                id="customerPhone"
                name="customerPhone"
                type="tel"
                value={formData.customerPhone}
                onChange={handleChange}
                placeholder="+1-555-123-4567"
                required
                className="bg-white border-gray-300"
              />
            </div>
          </div>

          {/* Trip Details */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">Trip Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-700">Travel Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal bg-white border-gray-300",
                        !formData.travelDate && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.travelDate ? format(formData.travelDate, "PPP") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-white border border-gray-200" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.travelDate}
                      onSelect={handleDateSelect}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label htmlFor="guests" className="text-gray-700">
                  Number of Guests *
                </Label>
                <Input
                  id="guests"
                  name="guests"
                  type="number"
                  min="1"
                  max={maxPeople}
                  value={formData.guests}
                  onChange={handleChange}
                  className="bg-white border-gray-300"
                />
                <p className="text-xs text-gray-500 mt-1">Maximum {maxPeople} guests allowed</p>
              </div>
            </div>
          </div>

          {/* Special Requests */}
          <div>
            <Label htmlFor="specialRequests" className="text-gray-700">
              Special Requests (Optional)
            </Label>
            <Textarea
              id="specialRequests"
              name="specialRequests"
              value={formData.specialRequests}
              onChange={handleChange}
              placeholder="Any dietary restrictions, accessibility needs, or special requests..."
              rows={3}
              className="bg-white border-gray-300"
            />
          </div>

          {/* Total Cost */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <DollarSign className="h-5 w-5 text-blue-600 mr-2" />
                <span className="font-semibold text-gray-900">Total Cost</span>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">${calculateTotal().toLocaleString()}</div>
                <div className="text-sm text-gray-600">
                  ${destination.price} × {formData.guests} guest{formData.guests > 1 ? "s" : ""}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white px-8">
              {loading ? "Processing..." : "Book Now"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
