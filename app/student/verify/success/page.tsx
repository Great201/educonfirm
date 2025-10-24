'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

function VerificationSuccessContent() {
  const searchParams = useSearchParams()
  const transactionRef = searchParams.get('transactionRef')
  const [verificationStatus, setVerificationStatus] = useState('pending') // 'pending', 'success', 'failed'
  const [message, setMessage] = useState('Verifying your payment and request...')

  useEffect(() => {
    if (transactionRef) {
      const verifyPayment = async () => {
        try {
          const response = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ transactionRef }),
          })

          const data = await response.json()

          if (response.ok && data.success) {
            setVerificationStatus('success')
            setMessage('Your payment has been confirmed, and your verification request is being processed!')
          } else {
            setVerificationStatus('failed')
            setMessage(data.message || 'Payment verification failed. Please contact support.')
          }
        } catch (error) {
          console.error('Error verifying payment:', error)
          setVerificationStatus('failed')
          setMessage('An error occurred during payment verification. Please try again or contact support.')
        }
      }
      verifyPayment()
    } else {
      // Use setTimeout to avoid synchronous setState in effect
      setTimeout(() => {
        setVerificationStatus('failed')
        setMessage('No transaction reference found. Please ensure you completed the payment process.')
      }, 0)
    }
  }, [transactionRef])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md text-center">
        {verificationStatus === 'success' && (
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}
        {verificationStatus === 'pending' && (
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-600"></div>
          </div>
        )}
        {verificationStatus === 'failed' && (
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        )}

        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          {verificationStatus === 'success'
            ? 'Verification Request Submitted!'
            : verificationStatus === 'pending'
            ? 'Processing Request...'
            : 'Verification Failed'}
        </h2>
        
        <p className="text-gray-600 mb-6">{message}</p>

        {verificationStatus === 'success' && (
          <div className="space-y-4">
            <p className="text-gray-700">
              You will receive an email notification once your details have been fully reconciled. You can also
              track the status on your dashboard.
            </p>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-left">
              <h3 className="font-semibold text-green-800 mb-2">What happens next?</h3>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• We&apos;ll contact the relevant authorities</li>
                <li>• Your details will be verified and corrected</li>
                <li>• You&apos;ll receive confirmation within 3-7 days</li>
                <li>• Your NYSC registration will be smooth</li>
              </ul>
            </div>

            {transactionRef && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Transaction Reference:</span> {transactionRef}
                </p>
              </div>
            )}
          </div>
        )}

        {verificationStatus === 'failed' && (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-left">
              <h3 className="font-semibold text-red-800 mb-2">What to do next?</h3>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• Check your payment method</li>
                <li>• Try the verification process again</li>
                <li>• Contact support if the issue persists</li>
                <li>• Check your email for payment confirmation</li>
              </ul>
            </div>
          </div>
        )}

        <div className="mt-8 space-y-3">
          <Link
            href="/student/dashboard"
            className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg focus:outline-none focus:shadow-outline transition-colors"
          >
            Go to Dashboard
          </Link>
          
          {verificationStatus === 'failed' && (
            <Link
              href="/student/verify"
              className="block w-full border border-gray-300 text-gray-700 font-bold py-3 px-6 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Try Again
            </Link>
          )}
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Need help? Contact us at{' '}
            <a href="mailto:support@educonfirm.com" className="text-blue-600 hover:text-blue-500">
              support@educonfirm.com
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function VerificationSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-100">
        <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md text-center">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-600"></div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Loading...</h2>
          <p className="text-gray-600">Please wait while we process your request.</p>
        </div>
      </div>
    }>
      <VerificationSuccessContent />
    </Suspense>
  )
}



