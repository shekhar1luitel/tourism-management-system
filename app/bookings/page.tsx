"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Navigation from "@/components/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Calendar,
  MapPin,
  Users,
  DollarSign,
  Search,
  Lock,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { toast } from "@/hooks/use-toast";

interface Booking {
  id: number;
  destination_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  booking_date: string;
  number_of_people: number;
  total_amount: number;
  payment_status: string;
  special_requests: string;
  created_at: string;
}

interface Destination {
  id: number;
  name: string;
  location: string;
  duration_days: number;
}

interface BookingWithDestination extends Booking {
  destination: Destination;
}

export default function BookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingWithDestination[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<
    BookingWithDestination[]
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [databaseConnected, setDatabaseConnected] = useState<boolean | null>(
    null
  );

  // Demo bookings for when database is not available
  const demoBookings: BookingWithDestination[] = user
    ? [
        {
          id: 1,
          destination_id: 1,
          customer_name: user.name,
          customer_email: user.email,
          customer_phone: "+1-555-0123",
          booking_date: "2024-03-15",
          number_of_people: 2,
          total_amount: 5000,
          payment_status: "confirmed",
          special_requests: "Vegetarian meals preferred",
          created_at: "2024-01-20T00:00:00Z",
          destination: {
            id: 1,
            name: "Everest Base Camp Trek",
            location: "Nepal",
            duration_days: 14,
          },
        },
        {
          id: 2,
          destination_id: 2,
          customer_name: user.name,
          customer_email: user.email,
          customer_phone: "+1-555-0123",
          booking_date: "2024-04-10",
          number_of_people: 1,
          total_amount: 1800,
          payment_status: "pending",
          special_requests: "",
          created_at: "2024-01-18T00:00:00Z",
          destination: {
            id: 2,
            name: "Annapurna Circuit",
            location: "Nepal",
            duration_days: 12,
          },
        },
      ]
    : [];

  useEffect(() => {
    if (user) {
      fetchBookings();
    } else {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    filterBookings();
  }, [searchTerm, bookings]);

  const fetchBookings = async () => {
    try {
      setLoading(true);

      // Fetch from API route instead of direct database access
      const response = await fetch(
        `/api/bookings/user?email=${encodeURIComponent(user?.email || "")}`
      );
      const data = await response.json();

      if (response.ok && data.databaseConnected) {
        setBookings(data.bookings);
        setDatabaseConnected(true);
      } else {
        console.log("Database not available, using demo data");
        setBookings(demoBookings);
        setDatabaseConnected(false);
      }
    } catch (error) {
      console.log("Error fetching bookings:", error);
      setBookings(demoBookings);
      setDatabaseConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const filterBookings = () => {
    let filtered = bookings;

    if (searchTerm) {
      filtered = filtered.filter(
        (booking) =>
          booking.destination.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          booking.destination.location
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          booking.payment_status
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
      );
    }

    setFilteredBookings(filtered);
  };

  const cancelBooking = async (bookingId: number) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    try {
      const response = await fetch("/api/bookings/cancel", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId,
          email: user?.email,
        }),
      });

      if (response.ok) {
        setBookings(
          bookings.map((booking) =>
            booking.id === bookingId
              ? { ...booking, payment_status: "cancelled" }
              : booking
          )
        );

        toast({
          title: "Booking Cancelled",
          description: "Your booking has been cancelled successfully.",
        });
      } else {
        throw new Error("Failed to cancel booking");
      }
    } catch (error) {
      console.error("Error cancelling booking:", error);
      toast({
        title: "Error",
        description: "Failed to cancel booking. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Show login required message if user is not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto bg-white border border-gray-200">
          <CardHeader className="text-center">
            <div className="mx-auto bg-red-100 w-12 h-12 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-6 w-6 text-red-600" />
            </div>
            <CardTitle className="text-gray-900">Login Required</CardTitle>
            <CardDescription className="text-gray-600">
              You need to sign in to view your bookings
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="bg-red-50 p-4 rounded-lg border border-red-200 mb-4">
              <p className="text-red-800 text-sm">
                Please sign in to view and manage your travel bookings.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
            <p className="text-gray-600 mt-2">
              Manage your travel bookings and reservations
            </p>
            {databaseConnected === false && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800 text-sm">
                  <strong>Demo Mode:</strong> Database not connected. Showing
                  sample bookings.
                </p>
              </div>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-white border border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Bookings
                </CardTitle>
                <Calendar className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {bookings.length}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Spent
                </CardTitle>
                <DollarSign className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {bookings
                    .reduce(
                      (sum, booking) => sum + Number(booking.total_amount),
                      0
                    )
                    .toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD",
                    })}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Confirmed
                </CardTitle>
                <MapPin className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {
                    bookings.filter((b) => b.payment_status === "confirmed")
                      .length
                  }
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Pending
                </CardTitle>
                <Users className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {
                    bookings.filter((b) => b.payment_status === "pending")
                      .length
                  }
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bookings Table */}
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-gray-900">Your Bookings</CardTitle>
                  <CardDescription className="text-gray-600">
                    View and manage your travel reservations
                  </CardDescription>
                </div>
              </div>

              {/* Search */}
              <div className="flex items-center space-x-2 mt-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search bookings..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white border-gray-300"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredBookings.length > 0 ? (
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader className="bg-gray-50">
                      <TableRow>
                        <TableHead className="text-gray-700">
                          Destination
                        </TableHead>
                        <TableHead className="text-gray-700">
                          Booking Date
                        </TableHead>
                        <TableHead className="text-gray-700">People</TableHead>
                        <TableHead className="text-gray-700">Amount</TableHead>
                        <TableHead className="text-gray-700">Status</TableHead>
                        <TableHead className="text-gray-700">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredBookings.map((booking) => (
                        <TableRow key={booking.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium text-gray-900">
                            <div>
                              <div className="font-medium">
                                {booking.destination.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {booking.destination.location} •{" "}
                                {booking.destination.duration_days} days
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-700">
                            {booking.booking_date}
                          </TableCell>
                          <TableCell className="text-gray-700">
                            {booking.number_of_people}
                          </TableCell>
                          <TableCell className="text-gray-700 font-medium">
                            ${booking.total_amount}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                booking.payment_status === "confirmed"
                                  ? "default"
                                  : booking.payment_status === "pending"
                                  ? "secondary"
                                  : "destructive"
                              }
                              className={
                                booking.payment_status === "confirmed"
                                  ? "bg-green-100 text-green-800"
                                  : booking.payment_status === "pending"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-red-100 text-red-800"
                              }
                            >
                              {booking.payment_status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {booking.payment_status === "pending" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => cancelBooking(booking.id)}
                                className="bg-white border-red-300 text-red-600 hover:bg-red-50"
                              >
                                Cancel
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No bookings found</p>
                  <p className="text-sm text-gray-400 mt-1">
                    {searchTerm
                      ? "Try adjusting your search"
                      : "Start exploring destinations to make your first booking"}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
