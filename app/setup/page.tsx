"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Database, Users, MapPin, CreditCard, Loader2 } from "lucide-react"

interface TestResult {
  name: string
  status: "success" | "error" | "loading"
  message: string
  details?: any
}

export default function SetupPage() {
  const [tests, setTests] = useState<TestResult[]>([
    { name: "Database Connection", status: "loading", message: "Testing connection..." },
    { name: "Tables Check", status: "loading", message: "Checking tables..." },
    { name: "Sample Data", status: "loading", message: "Verifying data..." },
    { name: "Authentication", status: "loading", message: "Testing auth..." },
  ])

  const [isRunning, setIsRunning] = useState(false)

  const runTests = async () => {
    setIsRunning(true)

    // Test 1: Database Connection
    try {
      const response = await fetch("/api/setup/test-db")
      const result = await response.json()

      setTests((prev) =>
        prev.map((test) =>
          test.name === "Database Connection"
            ? { ...test, status: result.success ? "success" : "error", message: result.message, details: result.data }
            : test,
        ),
      )
    } catch (error) {
      setTests((prev) =>
        prev.map((test) =>
          test.name === "Database Connection" ? { ...test, status: "error", message: "Connection failed" } : test,
        ),
      )
    }

    // Test 2: Tables Check
    try {
      const response = await fetch("/api/setup/check-tables")
      const result = await response.json()

      setTests((prev) =>
        prev.map((test) =>
          test.name === "Tables Check"
            ? { ...test, status: result.success ? "success" : "error", message: result.message, details: result.tables }
            : test,
        ),
      )
    } catch (error) {
      setTests((prev) =>
        prev.map((test) =>
          test.name === "Tables Check" ? { ...test, status: "error", message: "Tables check failed" } : test,
        ),
      )
    }

    // Test 3: Sample Data
    try {
      const response = await fetch("/api/setup/check-data")
      const result = await response.json()

      setTests((prev) =>
        prev.map((test) =>
          test.name === "Sample Data"
            ? { ...test, status: result.success ? "success" : "error", message: result.message, details: result.counts }
            : test,
        ),
      )
    } catch (error) {
      setTests((prev) =>
        prev.map((test) =>
          test.name === "Sample Data" ? { ...test, status: "error", message: "Data check failed" } : test,
        ),
      )
    }

    // Test 4: Authentication
    try {
      const response = await fetch("/api/setup/test-auth")
      const result = await response.json()

      setTests((prev) =>
        prev.map((test) =>
          test.name === "Authentication"
            ? { ...test, status: result.success ? "success" : "error", message: result.message, details: result.users }
            : test,
        ),
      )
    } catch (error) {
      setTests((prev) =>
        prev.map((test) =>
          test.name === "Authentication" ? { ...test, status: "error", message: "Auth test failed" } : test,
        ),
      )
    }

    setIsRunning(false)
  }

  useEffect(() => {
    runTests()
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "error":
        return <XCircle className="h-5 w-5 text-red-500" />
      case "loading":
        return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return (
          <Badge variant="default" className="bg-green-500">
            Success
          </Badge>
        )
      case "error":
        return <Badge variant="destructive">Error</Badge>
      case "loading":
        return <Badge variant="secondary">Testing...</Badge>
      default:
        return null
    }
  }

  const allTestsPassed = tests.every((test) => test.status === "success")

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Tourism Management System</h1>
          <p className="text-xl text-gray-600">Database Setup & Configuration</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                System Status
              </CardTitle>
              <CardDescription>Current system configuration and health</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tests.map((test, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(test.status)}
                      <div>
                        <p className="font-medium">{test.name}</p>
                        <p className="text-sm text-gray-600">{test.message}</p>
                      </div>
                    </div>
                    {getStatusBadge(test.status)}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Quick Actions
              </CardTitle>
              <CardDescription>Common setup and management tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={runTests} disabled={isRunning} className="w-full">
                {isRunning ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Running Tests...
                  </>
                ) : (
                  "Run System Tests"
                )}
              </Button>

              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => window.open("/admin/dashboard", "_blank")}
              >
                <MapPin className="mr-2 h-4 w-4" />
                Admin Dashboard
              </Button>

              <Button variant="outline" className="w-full bg-transparent" onClick={() => window.open("/", "_blank")}>
                <CreditCard className="mr-2 h-4 w-4" />
                Main Application
              </Button>
            </CardContent>
          </Card>
        </div>

        {allTestsPassed && (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="pt-6">
              <div className="text-center">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-green-800 mb-2">System Ready!</h3>
                <p className="text-green-700 mb-4">
                  All tests passed successfully. Your tourism management system is ready to use.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="bg-white p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Admin Login</h4>
                    <p>Email: admin@tourism.com</p>
                    <p>Password: admin123</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Test User</h4>
                    <p>Email: visitor@example.com</p>
                    <p>Password: visitor123</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 text-center text-sm text-gray-600">
          <p>Need help? Check the README.md file or contact support.</p>
        </div>
      </div>
    </div>
  )
}
