"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"

export default function PaymentCallback() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = useState<"loading" | "success" | "failed" | "pending">("loading")
  const [paymentDetails, setPaymentDetails] = useState<any>(null)

  useEffect(() => {
    const handlePaymentCallback = async () => {
      const pidx = searchParams.get("pidx")
      const callbackStatus = searchParams.get("status")
      const transactionId = searchParams.get("transaction_id")
      const amount = searchParams.get("amount")
      const purchaseOrderId = searchParams.get("purchase_order_id")

      if (!pidx) {
        setStatus("failed")
        return
      }

      try {
        // Verify payment with Khalti
        const verificationResponse = await fetch("/api/khalti/verify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ pidx }),
        })

        if (!verificationResponse.ok) {
          throw new Error("Payment verification failed")
        }

        const verificationData = await verificationResponse.json()
        setPaymentDetails(verificationData)

        // Update booking status based on verification
        if (verificationData.status === "Completed") {
          setStatus("success")

          // Update booking in database if possible
          if (purchaseOrderId) {
            try {
              await supabase
                .from("bookings")
                .update({
                  payment_status: "completed",
                  khalti_transaction_id: verificationData.transaction_id,
                })
                .eq("id", purchaseOrderId)
            } catch (dbError) {
              console.warn("Could not update booking status:", dbError)
            }
          }

          toast({
            title: "Payment Successful!",
            description: "Your booking has been confirmed.",
          })
        } else if (verificationData.status === "Pending") {
          setStatus("pending")
        } else {
          setStatus("failed")
          toast({
            title: "Payment Failed",
            description: "Your payment could not be processed.",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Payment callback error:", error)
        setStatus("failed")
        toast({
          title: "Payment Verification Failed",
          description: "Could not verify your payment status.",
          variant: "destructive",
        })
      }
    }

    handlePaymentCallback()
  }, [searchParams])

  const getStatusIcon = () => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-16 w-16 text-green-500" />
      case "failed":
        return <XCircle className="h-16 w-16 text-red-500" />
      case "pending":
        return <Clock className="h-16 w-16 text-yellow-500" />
      default:
        return <AlertCircle className="h-16 w-16 text-gray-500 animate-pulse" />
    }
  }

  const getStatusMessage = () => {
    switch (status) {
      case "success":
        return {
          title: "Payment Successful!",
          description: "Your booking has been confirmed. You will receive a confirmation email shortly.",
        }
      case "failed":
        return {
          title: "Payment Failed",
          description: "Your payment could not be processed. Please try again or contact support.",
        }
      case "pending":
        return {
          title: "Payment Pending",
          description: "Your payment is being processed. Please wait for confirmation.",
        }
      default:
        return {
          title: "Processing Payment...",
          description: "Please wait while we verify your payment.",
        }
    }
  }

  const statusMessage = getStatusMessage()

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">{getStatusIcon()}</div>
          <CardTitle className="text-2xl text-gray-900">{statusMessage.title}</CardTitle>
          <CardDescription className="text-gray-600">{statusMessage.description}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {paymentDetails && (
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">Payment Details</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <p>
                  <span className="font-medium">Amount:</span> NPR {(paymentDetails.total_amount / 100).toFixed(2)}
                </p>
                <p>
                  <span className="font-medium">Status:</span> {paymentDetails.status}
                </p>
                {paymentDetails.transaction_id && (
                  <p>
                    <span className="font-medium">Transaction ID:</span> {paymentDetails.transaction_id}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col space-y-2">
            <Button onClick={() => router.push("/")} className="bg-blue-600 hover:bg-blue-700 text-white">
              Back to Home
            </Button>

            {status === "success" && (
              <Button
                onClick={() => router.push("/bookings")}
                variant="outline"
                className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                View My Bookings
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
