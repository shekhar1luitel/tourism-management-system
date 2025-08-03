"use client"

import { useState, useEffect } from "react"
import { CheckCircle, XCircle, Clock, CreditCard } from "lucide-react"

interface PaymentStatusProps {
  khaltiLoaded: boolean
  khaltiAvailable: boolean
}

export default function PaymentStatus({ khaltiLoaded, khaltiAvailable }: PaymentStatusProps) {
  const [status, setStatus] = useState<"loading" | "available" | "simulation" | "error">("loading")

  useEffect(() => {
    if (!khaltiLoaded) {
      setStatus("loading")
    } else if (khaltiAvailable) {
      setStatus("available")
    } else {
      setStatus("simulation")
    }
  }, [khaltiLoaded, khaltiAvailable])

  const getStatusInfo = () => {
    switch (status) {
      case "loading":
        return {
          icon: <Clock className="h-4 w-4" />,
          text: "Loading payment system...",
          variant: "default" as const,
          color: "text-gray-600",
        }
      case "available":
        return {
          icon: <CheckCircle className="h-4 w-4" />,
          text: "Khalti payment gateway ready",
          variant: "default" as const,
          color: "text-green-600",
        }
      case "simulation":
        return {
          icon: <CreditCard className="h-4 w-4" />,
          text: "Payment will be simulated for demo",
          variant: "secondary" as const,
          color: "text-blue-600",
        }
      case "error":
        return {
          icon: <XCircle className="h-4 w-4" />,
          text: "Payment system unavailable",
          variant: "destructive" as const,
          color: "text-red-600",
        }
    }
  }

  const statusInfo = getStatusInfo()

  return (
    <div className="flex items-center justify-center space-x-2 p-2 bg-gray-50 rounded-lg">
      <div className={statusInfo.color}>{statusInfo.icon}</div>
      <span className={`text-sm ${statusInfo.color}`}>{statusInfo.text}</span>
    </div>
  )
}
