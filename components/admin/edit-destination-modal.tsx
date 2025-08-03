"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { supabase, type Destination } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"
import { Upload, X, ImageIcon } from "lucide-react"

interface EditDestinationModalProps {
  isOpen: boolean
  onClose: () => void
  destination: Destination | null
  onSuccess: () => void
  databaseConnected: boolean | null
}

export default function EditDestinationModal({
  isOpen,
  onClose,
  destination,
  onSuccess,
  databaseConnected,
}: EditDestinationModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    location: "",
    image_url: "",
    rating: "",
    duration_days: "",
  })
  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [removeImage, setRemoveImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (destination) {
      setFormData({
        name: destination.name,
        description: destination.description,
        price: destination.price.toString(),
        location: destination.location,
        image_url: destination.image_url,
        rating: destination.rating.toString(),
        duration_days: destination.duration_days.toString(),
      })
      setImagePreview(destination.image_url || "")
      setImageFile(null)
      setRemoveImage(false)
    }
  }, [destination])

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file",
          variant: "destructive",
        })
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image smaller than 5MB",
          variant: "destructive",
        })
        return
      }

      setImageFile(file)
      setRemoveImage(false)

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setImagePreview("")
    setRemoveImage(true)
    setFormData({ ...formData, image_url: "" })
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const convertImageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  const uploadImageToCloudinary = async (file: File): Promise<string> => {
    try {
      const base64 = await convertImageToBase64(file)

      // Using a free image hosting service as fallback
      const formData = new FormData()
      formData.append("image", base64.split(",")[1])

      const response = await fetch("https://api.imgbb.com/1/upload?key=demo", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const data = await response.json()
      return data.data.url
    } catch (error) {
      console.error("Error uploading to external service:", error)
      // Fallback to base64 data URL for demo purposes
      return await convertImageToBase64(file)
    }
  }

  const uploadImage = async (file: File): Promise<string> => {
    try {
      // First try Supabase storage if database is connected
      if (databaseConnected) {
        try {
          const fileExt = file.name.split(".").pop()
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
          const filePath = `destinations/${fileName}`

          // Try to upload to Supabase storage
          const { error: uploadError } = await supabase.storage.from("destination-images").upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
          })

          if (uploadError) {
            console.warn("Supabase storage error:", uploadError)
            // Fallback to external service
            return await uploadImageToCloudinary(file)
          }

          const { data } = supabase.storage.from("destination-images").getPublicUrl(filePath)

          return data.publicUrl
        } catch (storageError) {
          console.warn("Storage not available, using fallback:", storageError)
          return await uploadImageToCloudinary(file)
        }
      } else {
        // Demo mode - use base64 or external service
        return await uploadImageToCloudinary(file)
      }
    } catch (error) {
      console.error("Error uploading image:", error)
      // Final fallback - use base64 data URL
      return await convertImageToBase64(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!destination) return

    setLoading(true)

    try {
      let imageUrl = formData.image_url

      // Handle image upload if new file selected
      if (imageFile) {
        try {
          imageUrl = await uploadImage(imageFile)
        } catch (error) {
          console.error("Image upload failed:", error)
          toast({
            title: "Image upload failed",
            description: "Continuing with placeholder image",
            variant: "destructive",
          })
          imageUrl = `/placeholder.svg?height=300&width=400&text=${encodeURIComponent(formData.name)}`
        }
      } else if (removeImage) {
        imageUrl = ""
      }

      const destinationData = {
        name: formData.name,
        description: formData.description,
        price: Number.parseFloat(formData.price),
        location: formData.location,
        image_url: imageUrl || `/placeholder.svg?height=300&width=400&text=${encodeURIComponent(formData.name)}`,
        rating: Number.parseFloat(formData.rating),
        duration_days: Number.parseInt(formData.duration_days),
      }

      if (databaseConnected) {
        const { error } = await supabase.from("destinations").update(destinationData).eq("id", destination.id)
        if (error) throw error
      }

      toast({
        title: "Success",
        description: "Destination updated successfully",
      })

      onSuccess()
      onClose()
    } catch (error) {
      console.error("Error updating destination:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update destination",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle className="text-gray-900">Edit Destination</DialogTitle>
          <DialogDescription className="text-gray-600">Update the destination information.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name" className="text-gray-700">
                Destination Name *
              </Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Everest Base Camp Trek"
                required
                className="bg-white border-gray-300"
              />
            </div>
            <div>
              <Label htmlFor="location" className="text-gray-700">
                Location *
              </Label>
              <Input
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Nepal"
                required
                className="bg-white border-gray-300"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description" className="text-gray-700">
              Description *
            </Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the destination and what makes it special..."
              rows={3}
              required
              className="bg-white border-gray-300"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="price" className="text-gray-700">
                Price (USD) *
              </Label>
              <Input
                id="price"
                name="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                placeholder="1200.00"
                required
                className="bg-white border-gray-300"
              />
            </div>
            <div>
              <Label htmlFor="duration_days" className="text-gray-700">
                Duration (Days) *
              </Label>
              <Input
                id="duration_days"
                name="duration_days"
                type="number"
                value={formData.duration_days}
                onChange={handleChange}
                placeholder="14"
                required
                className="bg-white border-gray-300"
              />
            </div>
            <div>
              <Label htmlFor="rating" className="text-gray-700">
                Rating (1-5) *
              </Label>
              <Input
                id="rating"
                name="rating"
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={formData.rating}
                onChange={handleChange}
                placeholder="4.8"
                required
                className="bg-white border-gray-300"
              />
            </div>
          </div>

          {/* Image Upload Section */}
          <div className="space-y-4">
            <Label className="text-gray-700">Destination Image</Label>

            {/* Current Image Preview */}
            {imagePreview && !removeImage && (
              <div className="relative inline-block">
                <img
                  src={imagePreview || "/placeholder.svg"}
                  alt="Destination preview"
                  className="w-32 h-24 object-cover rounded-lg border border-gray-300"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                  onClick={handleRemoveImage}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            {/* Upload Button */}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                <Upload className="h-4 w-4" />
                {imagePreview && !removeImage ? "Change Image" : "Upload Image"}
              </Button>

              {imagePreview && !removeImage && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRemoveImage}
                  className="flex items-center gap-2 text-red-600 border-red-300 hover:bg-red-50 bg-white"
                >
                  <X className="h-4 w-4" />
                  Remove Image
                </Button>
              )}
            </div>

            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />

            {/* No Image State */}
            {(!imagePreview || removeImage) && (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-gray-50">
                <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No image selected</p>
                <p className="text-xs text-gray-400 mt-1">Click "Upload Image" to select an image from your device</p>
              </div>
            )}

            <p className="text-xs text-gray-500">
              Supported formats: JPG, PNG, GIF. Max size: 5MB. Leave empty to use default placeholder.
            </p>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
              {loading ? "Updating..." : "Update Destination"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
