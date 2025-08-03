export interface KhaltiConfig {
  secretKey: string
  baseUrl: string
}

export interface KhaltiPaymentRequest {
  amount: number
  purchase_order_id: string
  purchase_order_name: string
  customer_info: {
    name: string
    email: string
    phone: string
  }
  return_url: string
  website_url: string
}

export interface KhaltiPaymentResponse {
  pidx: string
  payment_url: string
  expires_at: string
  expires_in: number
}

export interface KhaltiVerificationRequest {
  pidx: string
}

export interface KhaltiVerificationResponse {
  pidx: string
  total_amount: number
  status: string
  transaction_id: string | null
  fee: number
  refunded: boolean
}

export const khaltiConfig: KhaltiConfig = {
  secretKey: process.env.KHALTI_SECRET_KEY || "test_secret_key_23424",
  baseUrl: process.env.NODE_ENV === "production" ? "https://khalti.com/api/v2" : "https://dev.khalti.com/api/v2",
}

export async function initiateKhaltiPayment(paymentData: KhaltiPaymentRequest): Promise<KhaltiPaymentResponse> {
  const response = await fetch(`${khaltiConfig.baseUrl}/epayment/initiate/`, {
    method: "POST",
    headers: {
      Authorization: `Key ${khaltiConfig.secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...paymentData,
      amount: Math.round(paymentData.amount * 100), // Convert to paisa
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Khalti payment initiation failed: ${JSON.stringify(error)}`)
  }

  return response.json()
}

export async function verifyKhaltiPayment(pidx: string): Promise<KhaltiVerificationResponse> {
  const response = await fetch(`${khaltiConfig.baseUrl}/epayment/lookup/`, {
    method: "POST",
    headers: {
      Authorization: `Key ${khaltiConfig.secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ pidx }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Khalti payment verification failed: ${JSON.stringify(error)}`)
  }

  return response.json()
}
