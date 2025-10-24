'use client'

import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface NameDiscrepancy {
  id: string
  type: string
  field: string
  schoolValue: string
  otherValue: string
  otherSource: string
  isResolved: boolean
}

interface VerificationRequest {
  id: string
  status: string
  requestType: string
  description?: string
  amount: number
  paymentStatus: string
  createdAt: string
}

declare global {
  interface Window {
    webpayCheckout: (request: {
      merchant_code: string
      pay_item_id: string
      txn_ref: string
      amount: number
      currency: string
      site_redirect_url: string
      onComplete: (response: { resp: string; txnref: string }) => void
      onClose: () => void
    }) => void
  }
}

export default function VerifyPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentInitiated, setPaymentInitiated] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/login')
      return
    }
    if ((session.user as any)?.role !== 'STUDENT') {
      router.push('/admin/dashboard')
      return
    }
  }, [session, status, router])

  const { data: discrepancies, isLoading: discrepanciesLoading } = useQuery<NameDiscrepancy[]>({
    queryKey: ['nameDiscrepancies'],
    queryFn: async () => {
      const response = await fetch('/api/student/discrepancies')
      if (!response.ok) throw new Error('Failed to fetch discrepancies')
      return response.json()
    },
    enabled: !!session
  })

  const { data: verificationRequests, isLoading: requestsLoading } = useQuery<VerificationRequest[]>({
    queryKey: ['verificationRequests'],
    queryFn: async () => {
      const response = await fetch('/api/student/verification-requests')
      if (!response.ok) throw new Error('Failed to fetch verification requests')
      return response.json()
    },
    enabled: !!session
  })

  // Load Interswitch script
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://newwebpay.qa.interswitchng.com/inline-checkout.js'
    script.async = true
    document.head.appendChild(script)

    return () => {
      document.head.removeChild(script)
    }
  }, [])

  const handlePayment = async () => {
    if (!discrepancies || discrepancies.length === 0) {
      alert('No discrepancies found to verify')
      return
    }

    setIsProcessing(true)

    try {
      // Create verification request
      const response = await fetch('/api/student/verification-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requestType: 'NAME_VERIFICATION',
          description: 'Name discrepancies verification request',
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create verification request')
      }

      const request = await response.json()
      const amount = request.amount || 250000 // 2500 NGN in kobo

      // Initialize Interswitch payment
      if (window.webpayCheckout) {
        const paymentRequest = {
          merchant_code: process.env.NEXT_PUBLIC_INTERSWITCH_MERCHANT_CODE || 'T1427',
          pay_item_id: process.env.NEXT_PUBLIC_INTERSWITCH_PAY_ITEM_ID || '101',
          txn_ref: request.paymentReference,
          amount: amount,
          currency: '566', // NGN
          site_redirect_url: `${window.location.origin}/student/verify/success`,
          onComplete: (response: { resp: string; txnref: string }) => {
            console.log('Payment completed:', response)
            if (response.resp === '00') {
              // Payment successful
              setPaymentInitiated(true)
              // Redirect to success page with transaction reference
              window.location.href = `/student/verify/success?transactionRef=${response.txnref}`
            } else {
              alert('Payment failed. Please try again.')
              setIsProcessing(false)
            }
          },
          onClose: () => {
            console.log('Payment cancelled')
            setIsProcessing(false)
          }
        }

        window.webpayCheckout(paymentRequest)
        setPaymentInitiated(true)
      } else {
        throw new Error('Payment system not available')
      }
    } catch (error) {
      console.error('Payment error:', error)
      alert('Error initiating payment. Please try again.')
      setIsProcessing(false)
    }
  }

  if (status === 'loading' || discrepanciesLoading || requestsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!session || (session.user as any)?.role !== 'STUDENT') {
    return null
  }

  const hasDiscrepancies = discrepancies && discrepancies.length > 0
  const pendingRequests = verificationRequests?.filter(req => req.status === 'PENDING') || []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/student/dashboard" className="text-xl font-bold text-gray-900">
                EduConfirm
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                {(session.user as any)?.name}
              </span>
              <Link
                href="/api/auth/signout"
                className="text-gray-500 hover:text-gray-700"
              >
                Sign Out
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Verify Your Details
          </h1>
          <p className="text-lg text-gray-600">
            Review and verify your personal information across different platforms
          </p>
        </div>

        {!hasDiscrepancies ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-green-800 mb-2">
              All Details Match!
            </h2>
            <p className="text-green-700 mb-4">
              Your personal information is consistent across all platforms. No verification needed.
            </p>
            <Link
              href="/student/dashboard"
              className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Discrepancies List */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">
                  Detected Discrepancies ({discrepancies?.length})
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  The following discrepancies were found between your school records and other platforms
                </p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {discrepancies?.map((discrepancy) => (
                    <div key={discrepancy.id} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          <span className="text-sm font-medium text-red-800">
                            {discrepancy.field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-red-600 mb-1">School Record:</p>
                            <p className="text-sm text-red-800 font-medium">{discrepancy.schoolValue}</p>
                          </div>
                          <div>
                            <p className="text-xs text-red-600 mb-1">{discrepancy.otherSource} Record:</p>
                            <p className="text-sm text-red-800 font-medium">{discrepancy.otherValue}</p>
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          {discrepancy.type.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Payment Section */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">
                  Verification Service
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  We&apos;ll help you resolve these discrepancies with the relevant authorities
                </p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-gray-200">
                    <span className="text-sm font-medium text-gray-700">Verification Fee</span>
                    <span className="text-lg font-semibold text-gray-900">₦2,500.00</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-gray-200">
                    <span className="text-sm font-medium text-gray-700">Processing Time</span>
                    <span className="text-sm text-gray-900">3-7 business days</span>
                  </div>
                  <div className="flex justify-between items-center py-3">
                    <span className="text-sm font-medium text-gray-700">What&apos;s Included</span>
                    <span className="text-sm text-gray-900">Complete verification & correction</span>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    onClick={handlePayment}
                    disabled={isProcessing || paymentInitiated}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    {isProcessing ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </>
                    ) : paymentInitiated ? (
                      'Payment Initiated...'
                    ) : (
                      'Pay ₦2,500 & Verify Details'
                    )}
                  </button>
                </div>

                <div className="mt-4 text-center">
                  <p className="text-xs text-gray-500">
                    Secure payment powered by Interswitch
                  </p>
                </div>
              </div>
            </div>

            {/* Recent Requests */}
            {pendingRequests.length > 0 && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">
                    Pending Requests
                  </h2>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {pendingRequests.map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-md border border-yellow-200">
                        <div>
                          <p className="text-sm font-medium text-yellow-800">
                            {request.requestType.replace('_', ' ')}
                          </p>
                          <p className="text-xs text-yellow-600">
                            Created: {new Date(request.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            {request.paymentStatus}
                          </span>
                          <span className="text-sm text-yellow-700">
                            ₦{(request.amount / 100).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}



