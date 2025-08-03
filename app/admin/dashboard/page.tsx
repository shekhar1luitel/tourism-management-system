"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Download,
  Users,
  MapPin,
  DollarSign,
  Calendar,
  X,
  ArrowLeft,
  Phone,
  Mail,
  User,
} from "lucide-react";

// Types
interface Destination {
  id: number;
  name: string;
  description: string;
  price: number;
  location: string;
  image_url: string;
  rating: number;
  duration_days: number;
  created_at: string;
}

interface Booking {
  id: number;
  destination_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  booking_date: string;
  number_of_people: number;
  total_amount: number;
  payment_id: string;
  payment_status: "pending" | "confirmed" | "cancelled";
  special_requests: string;
  created_at: string;
}

interface DestinationForm {
  name: string;
  description: string;
  price: number;
  location: string;
  image_url: string;
  rating: number;
  duration_days: number;
}

export default function AdminDashboard() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("destinations");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingDestination, setEditingDestination] =
    useState<Destination | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState<number | null>(null);

  // Form state
  const [destinationForm, setDestinationForm] = useState<DestinationForm>({
    name: "",
    description: "",
    price: 0,
    location: "",
    image_url: "",
    rating: 0,
    duration_days: 0,
  });

  // Toast notification function
  const showToast = (
    title: string,
    description: string,
    variant: "default" | "destructive" = "default"
  ) => {
    const toast = document.createElement("div");
    toast.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 transition-all duration-300 ${
      variant === "destructive"
        ? "bg-red-100 border border-red-400 text-red-700"
        : "bg-green-100 border border-green-400 text-green-700"
    }`;
    toast.innerHTML = `<strong>${title}</strong><br/>${description}`;
    document.body.appendChild(toast);
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 3000);
  };

  // Demo data for fallback
  const demoDestinations: Destination[] = [
    {
      id: 1,
      name: "Everest Base Camp Trek",
      description:
        "Experience the ultimate adventure with our 14-day trek to Everest Base Camp. Journey through stunning Himalayan landscapes, traditional Sherpa villages, and witness breathtaking mountain views.",
      price: 2499,
      location: "Nepal",
      image_url:
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=400&h=300&fit=crop",
      rating: 4.9,
      duration_days: 14,
      created_at: "2024-01-15T00:00:00Z",
    },
    {
      id: 2,
      name: "Annapurna Circuit",
      description:
        "Discover the diverse landscapes of the Annapurna region on this classic 16-day trek. From subtropical forests to high alpine passes, this journey offers incredible variety.",
      price: 1899,
      location: "Nepal",
      image_url:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
      rating: 4.7,
      duration_days: 16,
      created_at: "2024-01-10T00:00:00Z",
    },
    {
      id: 3,
      name: "Kilimanjaro Climb",
      description:
        "Conquer Africa's highest peak on this 7-day adventure. Multiple route options available, all leading to the spectacular Uhuru Peak at 5,895 meters.",
      price: 3299,
      location: "Tanzania",
      image_url:
        "https://images.unsplash.com/photo-1609198092458-38a293c7ac4b?w=400&h=300&fit=crop",
      rating: 4.8,
      duration_days: 7,
      created_at: "2024-01-05T00:00:00Z",
    },
  ];

  const demoBookings: Booking[] = [
    {
      id: 1,
      destination_id: 1,
      customer_name: "John Smith",
      customer_email: "john@example.com",
      customer_phone: "+1-555-0123",
      booking_date: "2024-03-15",
      number_of_people: 2,
      total_amount: 4998,
      payment_id: "PAY_001",
      payment_status: "confirmed",
      special_requests: "Vegetarian meals preferred",
      created_at: "2024-01-20T00:00:00Z",
    },
    {
      id: 2,
      destination_id: 2,
      customer_name: "Sarah Johnson",
      customer_email: "sarah@example.com",
      customer_phone: "+1-555-0456",
      booking_date: "2024-04-10",
      number_of_people: 1,
      total_amount: 1899,
      payment_id: "PAY_002",
      payment_status: "pending",
      special_requests: "",
      created_at: "2024-01-18T00:00:00Z",
    },
    {
      id: 3,
      destination_id: 3,
      customer_name: "Mike Wilson",
      customer_email: "mike@example.com",
      customer_phone: "+1-555-0789",
      booking_date: "2024-05-20",
      number_of_people: 3,
      total_amount: 9897,
      payment_id: "PAY_003",
      payment_status: "confirmed",
      special_requests: "Need equipment rental",
      created_at: "2024-01-15T00:00:00Z",
    },
  ];

  useEffect(() => {
    loadData();
  }, []);

  // Database API functions
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

  const loadData = async () => {
    try {
      setLoading(true);

      // Try to fetch from your database API

      const [destinationsResponse, bookingsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/destinations`).catch(() => null),
        fetch(`${API_BASE_URL}/bookings`).catch(() => null),
      ]);

      let destinationsData = [];
      let bookingsData = [];

      if (destinationsResponse && destinationsResponse.ok) {
        const result = await destinationsResponse.json();
        destinationsData = result.data || result || [];
      }

      if (bookingsResponse && bookingsResponse.ok) {
        const result = await bookingsResponse.json();
        bookingsData = result.data || result || [];
      }

      // Use API data if available, otherwise fall back to demo data
      setDestinations(
        destinationsData.length > 0 ? destinationsData : demoDestinations
      );
      setBookings(bookingsData.length > 0 ? bookingsData : demoBookings);

      if (destinationsData.length > 0 || bookingsData.length > 0) {
        showToast("Success", "Data loaded from database");
      } else {
        showToast("Info", "Using demo data - database not connected");
      }
    } catch (error) {
      console.error("Failed to load data:", error);
      setDestinations(demoDestinations);
      setBookings(demoBookings);
      showToast("Warning", "Using demo data - database connection failed");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setDestinationForm({
      name: "",
      description: "",
      price: 0,
      location: "",
      image_url: "",
      rating: 0,
      duration_days: 0,
    });
  };

  const handleAddDestination = async () => {
    try {
      // Validate form
      if (
        !destinationForm.name ||
        !destinationForm.location ||
        destinationForm.price <= 0
      ) {
        showToast("Error", "Please fill in all required fields", "destructive");
        return;
      }

      const newDestination: Destination = {
        ...destinationForm,
        id: Date.now(), // In real app, this would be generated by database
        created_at: new Date().toISOString(),
      };

      // Try to save to database
      try {
        const response = await fetch(`${API_BASE_URL}/destinations`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(destinationForm),
        });

        if (response.ok) {
          const result = await response.json();
          setDestinations([...destinations, result.data || newDestination]);
          showToast("Success", "Destination added successfully");
        } else {
          throw new Error("Database save failed");
        }
      } catch (error) {
        // Fallback to local state if database fails
        setDestinations([...destinations, newDestination]);
        showToast(
          "Warning",
          "Destination added locally (database not connected)"
        );
      }

      setShowAddModal(false);
      resetForm();
    } catch (error) {
      console.error("Error adding destination:", error);
      showToast("Error", "Failed to add destination", "destructive");
    }
  };

  const handleEditDestination = (destination: Destination) => {
    setEditingDestination(destination);
    setDestinationForm({
      name: destination.name,
      description: destination.description,
      price: destination.price,
      location: destination.location,
      image_url: destination.image_url,
      rating: destination.rating,
      duration_days: destination.duration_days,
    });
    setShowEditModal(true);
  };

  const handleUpdateDestination = async () => {
    if (!editingDestination) return;

    try {
      // Validate form
      if (
        !destinationForm.name ||
        !destinationForm.location ||
        destinationForm.price <= 0
      ) {
        showToast("Error", "Please fill in all required fields", "destructive");
        return;
      }

      const updatedDestination: Destination = {
        ...editingDestination,
        ...destinationForm,
      };

      // Try to update in database
      try {
        const response = await fetch(
          `${API_BASE_URL}/destinations/${editingDestination.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(destinationForm),
          }
        );

        if (response.ok) {
          const result = await response.json();
          setDestinations(
            destinations.map((d) =>
              d.id === editingDestination.id
                ? result.data || updatedDestination
                : d
            )
          );
          showToast("Success", "Destination updated successfully");
        } else {
          throw new Error("Database update failed");
        }
      } catch (error) {
        // Fallback to local state if database fails
        setDestinations(
          destinations.map((d) =>
            d.id === editingDestination.id ? updatedDestination : d
          )
        );
        showToast(
          "Warning",
          "Destination updated locally (database not connected)"
        );
      }

      setShowEditModal(false);
      setEditingDestination(null);
      resetForm();
    } catch (error) {
      console.error("Error updating destination:", error);
      showToast("Error", "Failed to update destination", "destructive");
    }
  };

  const handleDeleteDestination = async (id: number) => {
    try {
      // Try to delete from database
      try {
        const response = await fetch(`${API_BASE_URL}/destinations/${id}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setDestinations(destinations.filter((d) => d.id !== id));
          showToast("Success", "Destination deleted successfully");
        } else {
          throw new Error("Database delete failed");
        }
      } catch (error) {
        // Fallback to local state if database fails
        setDestinations(destinations.filter((d) => d.id !== id));
        showToast(
          "Warning",
          "Destination deleted locally (database not connected)"
        );
      }

      setShowDeleteDialog(null);
    } catch (error) {
      console.error("Error deleting destination:", error);
      showToast("Error", "Failed to delete destination", "destructive");
    }
  };

  const updateBookingStatus = async (bookingId: number, newStatus: string) => {
    try {
      const updatedBooking = bookings.find((b) => b.id === bookingId);
      if (!updatedBooking) return;

      // Try to update in database
      try {
        const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ payment_status: newStatus }),
        });

        if (response.ok) {
          setBookings(
            bookings.map((booking) =>
              booking.id === bookingId
                ? {
                    ...booking,
                    payment_status: newStatus as
                      | "pending"
                      | "confirmed"
                      | "cancelled",
                  }
                : booking
            )
          );

          // Update selected booking if it's the one being updated
          if (selectedBooking && selectedBooking.id === bookingId) {
            setSelectedBooking({
              ...selectedBooking,
              payment_status: newStatus as
                | "pending"
                | "confirmed"
                | "cancelled",
            });
          }

          showToast("Success", "Booking status updated successfully");
        } else {
          throw new Error("Database update failed");
        }
      } catch (error) {
        // Fallback to local state if database fails
        setBookings(
          bookings.map((booking) =>
            booking.id === bookingId
              ? {
                  ...booking,
                  payment_status: newStatus as
                    | "pending"
                    | "confirmed"
                    | "cancelled",
                }
              : booking
          )
        );

        // Update selected booking if it's the one being updated
        if (selectedBooking && selectedBooking.id === bookingId) {
          setSelectedBooking({
            ...selectedBooking,
            payment_status: newStatus as "pending" | "confirmed" | "cancelled",
          });
        }

        showToast(
          "Warning",
          "Booking status updated locally (database not connected)"
        );
      }
    } catch (error) {
      console.error("Error updating booking status:", error);
      showToast("Error", "Failed to update booking status", "destructive");
    }
  };

  const exportBookings = () => {
    const csvContent = [
      [
        "ID",
        "Customer Name",
        "Email",
        "Phone",
        "Destination",
        "Booking Date",
        "People",
        "Amount",
        "Status",
      ],
      ...filteredBookings.map((booking) => {
        const destination = destinations.find(
          (d) => d.id === booking.destination_id
        );
        return [
          booking.id,
          booking.customer_name,
          booking.customer_email,
          booking.customer_phone,
          destination?.name || "Unknown",
          booking.booking_date,
          booking.number_of_people,
          `$${booking.total_amount}`,
          booking.payment_status,
        ];
      }),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bookings-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleBookingClick = (booking: Booking) => {
    setSelectedBooking(booking);
  };

  const handleBackToBookings = () => {
    setSelectedBooking(null);
  };

  const filteredDestinations = destinations.filter(
    (destination) =>
      destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      destination.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customer_email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || booking.payment_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalRevenue = bookings
    .filter((b) => b.payment_status === "confirmed")
    .reduce((sum, b) => sum + Number(b.total_amount), 0);

  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter(
    (b) => b.payment_status === "confirmed"
  ).length;
  const pendingBookings = bookings.filter(
    (b) => b.payment_status === "pending"
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Manage destinations and bookings for your tourism business
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">
                Total Revenue
              </h3>
              <DollarSign className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              ${totalRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              From confirmed bookings
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">
                Total Bookings
              </h3>
              <Calendar className="h-4 w-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {totalBookings}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {confirmedBookings} confirmed, {pendingBookings} pending
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">
                Destinations
              </h3>
              <MapPin className="h-4 w-4 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {destinations.length}
            </div>
            <p className="text-xs text-gray-500 mt-1">Active destinations</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Customers</h3>
              <Users className="h-4 w-4 text-orange-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {new Set(bookings.map((b) => b.customer_email)).size}
            </div>
            <p className="text-xs text-gray-500 mt-1">Unique customers</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white border border-gray-200 rounded-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab("destinations")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "destinations"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Destinations
              </button>
              <button
                onClick={() => setActiveTab("bookings")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "bookings"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Bookings
              </button>
            </nav>
          </div>
        </div>

        {/* Destinations Tab */}
        {activeTab === "destinations" && (
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Destinations
                  </h2>
                  <p className="text-gray-600 mt-1">
                    Manage your travel destinations and packages
                  </p>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Destination</span>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Search */}
              <div className="flex items-center space-x-2 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search destinations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Destinations Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Price
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Duration
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Rating
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredDestinations.map((destination) => (
                      <tr key={destination.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-3">
                            <img
                              src={destination.image_url}
                              alt={destination.name}
                              className="w-12 h-8 object-cover rounded border border-gray-200"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src =
                                  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop";
                              }}
                            />
                            <div>
                              <div className="font-medium text-gray-900">
                                {destination.name}
                              </div>
                              <div className="text-sm text-gray-500 truncate max-w-xs">
                                {destination.description}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          {destination.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          ${destination.price}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                          {destination.duration_days} days
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            ⭐ {destination.rating}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleEditDestination(destination)}
                              className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() =>
                                setShowDeleteDialog(destination.id)
                              }
                              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredDestinations.length === 0 && (
                <div className="text-center py-8">
                  <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No destinations found</p>
                  <p className="text-sm text-gray-400 mt-1">
                    {searchTerm
                      ? "Try adjusting your search"
                      : "Add your first destination to get started"}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === "bookings" && !selectedBooking && (
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Bookings
                  </h2>
                  <p className="text-gray-600 mt-1">
                    Manage customer bookings and payments
                  </p>
                </div>
                <button
                  onClick={exportBookings}
                  className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Filters */}
              <div className="flex items-center space-x-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search bookings..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Bookings Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Destination
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        People
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredBookings.map((booking) => {
                      const destination = destinations.find(
                        (d) => d.id === booking.destination_id
                      );
                      return (
                        <tr
                          key={booking.id}
                          className="hover:bg-gray-50 cursor-pointer transition-colors"
                          onClick={() => handleBookingClick(booking)}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="font-medium text-gray-900">
                                {booking.customer_name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {booking.customer_email}
                              </div>
                              <div className="text-sm text-gray-500">
                                {booking.customer_phone}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                            {destination?.name || "Unknown Destination"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                            {booking.booking_date}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                            {booking.number_of_people}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-700 font-medium">
                            ${booking.total_amount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                booking.payment_status === "confirmed"
                                  ? "bg-green-100 text-green-800"
                                  : booking.payment_status === "pending"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {booking.payment_status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <select
                              value={booking.payment_status}
                              onChange={(e) => {
                                e.stopPropagation();
                                updateBookingStatus(booking.id, e.target.value);
                              }}
                              className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredBookings.length === 0 && (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No bookings found</p>
                  <p className="text-sm text-gray-400 mt-1">
                    {searchTerm || statusFilter !== "all"
                      ? "Try adjusting your filters"
                      : "Bookings will appear here when customers make reservations"}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Booking Details View */}
        {activeTab === "bookings" && selectedBooking && (
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handleBackToBookings}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="h-5 w-5 text-gray-600" />
                  </button>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      Booking Details
                    </h2>
                    <p className="text-gray-600 mt-1">
                      Booking ID: #{selectedBooking.id}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <select
                    value={selectedBooking.payment_status}
                    onChange={(e) =>
                      updateBookingStatus(selectedBooking.id, e.target.value)
                    }
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      selectedBooking.payment_status === "confirmed"
                        ? "bg-green-100 text-green-800"
                        : selectedBooking.payment_status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {selectedBooking.payment_status}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Customer Information */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <User className="h-5 w-5 mr-2 text-blue-600" />
                      Customer Information
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="space-y-3">
                        <div className="flex items-center">
                          <User className="h-4 w-4 text-gray-400 mr-3" />
                          <div>
                            <span className="text-sm text-gray-500">Name</span>
                            <p className="font-medium text-gray-900">
                              {selectedBooking.customer_name}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Mail className="h-4 w-4 text-gray-400 mr-3" />
                          <div>
                            <span className="text-sm text-gray-500">Email</span>
                            <p className="font-medium text-gray-900">
                              {selectedBooking.customer_email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 text-gray-400 mr-3" />
                          <div>
                            <span className="text-sm text-gray-500">Phone</span>
                            <p className="font-medium text-gray-900">
                              {selectedBooking.customer_phone}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Booking Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <Calendar className="h-5 w-5 mr-2 text-blue-600" />
                      Booking Information
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-sm text-gray-500">
                            Booking Date
                          </span>
                          <p className="font-medium text-gray-900">
                            {selectedBooking.booking_date}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">
                            Number of People
                          </span>
                          <p className="font-medium text-gray-900">
                            {selectedBooking.number_of_people}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">
                            Total Amount
                          </span>
                          <p className="font-medium text-gray-900 text-lg">
                            ${selectedBooking.total_amount}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">
                            Payment ID
                          </span>
                          <p className="font-medium text-gray-900">
                            {selectedBooking.payment_id}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4">
                        <span className="text-sm text-gray-500">
                          Created At
                        </span>
                        <p className="font-medium text-gray-900">
                          {new Date(
                            selectedBooking.created_at
                          ).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Destination Information */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <MapPin className="h-5 w-5 mr-2 text-blue-600" />
                      Destination Details
                    </h3>
                    {(() => {
                      const destination = destinations.find(
                        (d) => d.id === selectedBooking.destination_id
                      );
                      if (!destination) {
                        return (
                          <div className="bg-gray-50 rounded-lg p-4">
                            <p className="text-gray-500">
                              Destination not found
                            </p>
                          </div>
                        );
                      }
                      return (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-start space-x-4">
                            <img
                              src={destination.image_url}
                              alt={destination.name}
                              className="w-24 h-16 object-cover rounded-lg border border-gray-200"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src =
                                  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop";
                              }}
                            />
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 text-lg">
                                {destination.name}
                              </h4>
                              <p className="text-gray-600 mt-1">
                                {destination.location}
                              </p>
                              <div className="flex items-center mt-2 space-x-4">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                  ⭐ {destination.rating}
                                </span>
                                <span className="text-sm text-gray-500">
                                  {destination.duration_days} days
                                </span>
                                <span className="text-sm font-medium text-gray-900">
                                  ${destination.price} per person
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="mt-4">
                            <p className="text-sm text-gray-600">
                              {destination.description}
                            </p>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Special Requests */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Special Requests
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      {selectedBooking.special_requests ? (
                        <p className="text-gray-700">
                          {selectedBooking.special_requests}
                        </p>
                      ) : (
                        <p className="text-gray-500 italic">
                          No special requests
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Payment Summary */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <DollarSign className="h-5 w-5 mr-2 text-blue-600" />
                      Payment Summary
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      {(() => {
                        const destination = destinations.find(
                          (d) => d.id === selectedBooking.destination_id
                        );
                        const pricePerPerson = destination?.price || 0;
                        return (
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-600">
                                Price per person
                              </span>
                              <span className="font-medium">
                                ${pricePerPerson}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">
                                Number of people
                              </span>
                              <span className="font-medium">
                                {selectedBooking.number_of_people}
                              </span>
                            </div>
                            <div className="border-t border-gray-200 pt-2 mt-2">
                              <div className="flex justify-between">
                                <span className="font-semibold text-gray-900">
                                  Total Amount
                                </span>
                                <span className="font-bold text-lg text-gray-900">
                                  ${selectedBooking.total_amount}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Add Destination Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Add New Destination
                  </h3>
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      resetForm();
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name *
                    </label>
                    <input
                      type="text"
                      value={destinationForm.name}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          name: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter destination name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={destinationForm.location}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          location: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter location"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price (USD) *
                    </label>
                    <input
                      type="number"
                      value={destinationForm.price}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          price: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter price"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration (Days)
                    </label>
                    <input
                      type="number"
                      value={destinationForm.duration_days}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          duration_days: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter duration in days"
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rating (1-5)
                    </label>
                    <input
                      type="number"
                      value={destinationForm.rating}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          rating: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter rating"
                      min="1"
                      max="5"
                      step="0.1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Image URL
                    </label>
                    <input
                      type="url"
                      value={destinationForm.image_url}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          image_url: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter image URL"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={destinationForm.description}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          description: e.target.value,
                        })
                      }
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter destination description"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddDestination}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Add Destination
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Destination Modal */}
        {showEditModal && editingDestination && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Edit Destination
                  </h3>
                  <button
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingDestination(null);
                      resetForm();
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name *
                    </label>
                    <input
                      type="text"
                      value={destinationForm.name}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          name: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter destination name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={destinationForm.location}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          location: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter location"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price (USD) *
                    </label>
                    <input
                      type="number"
                      value={destinationForm.price}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          price: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter price"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration (Days)
                    </label>
                    <input
                      type="number"
                      value={destinationForm.duration_days}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          duration_days: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter duration in days"
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rating (1-5)
                    </label>
                    <input
                      type="number"
                      value={destinationForm.rating}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          rating: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter rating"
                      min="1"
                      max="5"
                      step="0.1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Image URL
                    </label>
                    <input
                      type="url"
                      value={destinationForm.image_url}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          image_url: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter image URL"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={destinationForm.description}
                      onChange={(e) =>
                        setDestinationForm({
                          ...destinationForm,
                          description: e.target.value,
                        })
                      }
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter destination description"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingDestination(null);
                    resetForm();
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateDestination}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Update Destination
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        {showDeleteDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
                  <Trash2 className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">
                  Delete Destination
                </h3>
                <p className="text-gray-600 text-center mb-6">
                  Are you sure you want to delete "
                  {destinations.find((d) => d.id === showDeleteDialog)?.name}"?
                  This action cannot be undone.
                </p>
                <div className="flex justify-center space-x-3">
                  <button
                    onClick={() => setShowDeleteDialog(null)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDeleteDestination(showDeleteDialog)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
