"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Users, Award, Heart, Mountain, Globe, Shield, Star } from "lucide-react"
import Navigation from "@/components/navigation"

export default function AboutPage() {
  const stats = [
    { icon: Users, label: "Happy Travelers", value: "10,000+" },
    { icon: MapPin, label: "Destinations", value: "50+" },
    { icon: Award, label: "Years Experience", value: "15+" },
    { icon: Star, label: "Average Rating", value: "4.8" },
  ]

  const values = [
    {
      icon: Shield,
      title: "Safety First",
      description:
        "Your safety is our top priority. We maintain the highest safety standards and work with certified guides.",
    },
    {
      icon: Heart,
      title: "Authentic Experiences",
      description: "We provide genuine cultural experiences that connect you with local communities and traditions.",
    },
    {
      icon: Globe,
      title: "Sustainable Tourism",
      description:
        "We're committed to responsible tourism that benefits local communities and preserves the environment.",
    },
    {
      icon: Mountain,
      title: "Expert Guides",
      description: "Our experienced local guides have deep knowledge of the regions and ensure memorable adventures.",
    },
  ]

  const team = [
    {
      name: "Rajesh Sharma",
      role: "Founder & CEO",
      image: "/placeholder.svg?height=200&width=200&text=Rajesh",
      description: "With 20+ years in tourism, Rajesh founded Nepal Tourism to share the beauty of the Himalayas.",
    },
    {
      name: "Sita Gurung",
      role: "Head of Operations",
      image: "/placeholder.svg?height=200&width=200&text=Sita",
      description: "Sita ensures every trip runs smoothly with her exceptional organizational skills.",
    },
    {
      name: "Pemba Sherpa",
      role: "Lead Mountain Guide",
      image: "/placeholder.svg?height=200&width=200&text=Pemba",
      description: "Pemba has summited Everest 8 times and leads our most challenging mountain expeditions.",
    },
  ]

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">About Nepal Tourism</h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-90">
              Your trusted partner for unforgettable adventures in the heart of the Himalayas
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
            {stats.map((stat, index) => (
              <Card key={index} className="bg-white border-0 shadow-lg text-center">
                <CardContent className="p-6">
                  <stat.icon className="h-8 w-8 text-blue-600 mx-auto mb-4" />
                  <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Story Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  Founded in 2008, Nepal Tourism began as a small family business with a simple mission: to share the
                  incredible beauty and rich culture of Nepal with travelers from around the world.
                </p>
                <p>
                  What started as a local trekking company has grown into one of Nepal's most trusted tourism operators,
                  offering everything from challenging mountain expeditions to cultural tours and wildlife safaris.
                </p>
                <p>
                  Today, we're proud to have helped over 10,000 travelers create unforgettable memories while supporting
                  local communities and promoting sustainable tourism practices.
                </p>
              </div>
            </div>
            <div className="relative">
              <img
                src="/placeholder.svg?height=400&width=600&text=Nepal+Mountains"
                alt="Nepal Mountains"
                className="rounded-lg shadow-lg w-full h-80 object-cover"
              />
              <Badge className="absolute top-4 left-4 bg-blue-600 text-white">Since 2008</Badge>
            </div>
          </div>

          {/* Values Section */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => (
                <Card key={index} className="bg-white border-0 shadow-lg">
                  <CardHeader className="text-center">
                    <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <value.icon className="h-8 w-8 text-blue-600" />
                    </div>
                    <CardTitle className="text-xl text-gray-900">{value.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-gray-600 text-center">{value.description}</CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Team Section */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Meet Our Team</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {team.map((member, index) => (
                <Card key={index} className="bg-white border-0 shadow-lg">
                  <CardContent className="p-6 text-center">
                    <img
                      src={member.image || "/placeholder.svg"}
                      alt={member.name}
                      className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                    />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
                    <Badge variant="secondary" className="mb-4">
                      {member.role}
                    </Badge>
                    <p className="text-gray-600 text-sm">{member.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Mission Section */}
          <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
              <p className="text-xl max-w-4xl mx-auto opacity-90">
                To provide exceptional travel experiences that showcase the natural beauty and cultural richness of
                Nepal while promoting sustainable tourism practices that benefit local communities and preserve our
                environment for future generations.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
