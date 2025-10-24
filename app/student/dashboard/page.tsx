'use client'

import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

interface StudentProfile {
  id: string
  firstName: string
  lastName: string
  middleName?: string
  dateOfBirth: string
  gender: string
  stateOfOrigin: string
  phoneNumber?: string
  schoolFirstName: string
  schoolLastName: string
  schoolMiddleName?: string
  schoolDateOfBirth: string
  schoolGender: string
  schoolStateOfOrigin: string
  ninFirstName?: string
  ninLastName?: string
  ninMiddleName?: string
  ninDateOfBirth?: string
  ninGender?: string
  ninStateOfOrigin?: string
  ninNumber?: string
  waecFirstName?: string
  waecLastName?: string
  waecMiddleName?: string
  waecDateOfBirth?: string
  waecGender?: string
  waecStateOfOrigin?: string
  waecNumber?: string
  nimcFirstName?: string
  nimcLastName?: string
  nimcMiddleName?: string
  nimcDateOfBirth?: string
  nimcGender?: string
  nimcStateOfOrigin?: string
  nimcNumber?: string
}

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

export default function StudentDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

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

  const { data: profile, isLoading: profileLoading } = useQuery<StudentProfile>({
    queryKey: ['studentProfile'],
    queryFn: async () => {
      const response = await fetch('/api/student/profile')
      if (!response.ok) throw new Error('Failed to fetch profile')
      return response.json()
    },
    enabled: !!session
  })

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

  if (status === 'loading' || profileLoading || discrepanciesLoading || requestsLoading) {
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
  const completedRequests = verificationRequests?.filter(req => req.status === 'COMPLETED') || []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">EduConfirm</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {profile?.firstName} {profile?.lastName}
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    hasDiscrepancies ? 'bg-red-100' : 'bg-green-100'
                  }`}>
                    <svg className={`w-5 h-5 ${hasDiscrepancies ? 'text-red-600' : 'text-green-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Verification Status
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {hasDiscrepancies ? 'Needs Attention' : 'All Clear'}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Pending Requests
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {pendingRequests.length}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Completed
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {completedRequests.length}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Profile Overview */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Your Profile Overview
              </h3>
              {profile && (
                <div className="space-y-3">
                  <div>
                    <span className="text-sm font-medium text-gray-500">Full Name:</span>
                    <p className="text-sm text-gray-900">
                      {profile.schoolFirstName} {profile.schoolMiddleName} {profile.schoolLastName}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Date of Birth:</span>
                    <p className="text-sm text-gray-900">
                      {new Date(profile.schoolDateOfBirth).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Gender:</span>
                    <p className="text-sm text-gray-900">{profile.schoolGender}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">State of Origin:</span>
                    <p className="text-sm text-gray-900">{profile.schoolStateOfOrigin}</p>
                  </div>
                </div>
              )}
              <div className="mt-6">
                <Link
                  href="/student/profile"
                  className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                >
                  View full profile →
                </Link>
              </div>
            </div>
          </div>

          {/* Name Comparison */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Name Comparison
              </h3>
              {profile && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-500">School Records</span>
                      <p className="text-gray-900">
                        {profile.schoolFirstName} {profile.schoolMiddleName} {profile.schoolLastName}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">NIN Records</span>
                      <p className="text-gray-900">
                        {profile.ninFirstName || 'Not available'} {profile.ninMiddleName || ''} {profile.ninLastName || ''}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-500">WAEC Records</span>
                      <p className="text-gray-900">
                        {profile.waecFirstName || 'Not available'} {profile.waecMiddleName || ''} {profile.waecLastName || ''}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">NIMC Records</span>
                      <p className="text-gray-900">
                        {profile.nimcFirstName || 'Not available'} {profile.nimcMiddleName || ''} {profile.nimcLastName || ''}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Discrepancies Section */}
        {hasDiscrepancies && (
          <div className="mt-8 bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Detected Discrepancies
              </h3>
              <div className="space-y-3">
                {discrepancies?.map((discrepancy) => (
                  <div key={discrepancy.id} className="flex items-center justify-between p-3 bg-red-50 rounded-md">
                    <div>
                      <p className="text-sm font-medium text-red-800">
                        {discrepancy.field}: {discrepancy.schoolValue} vs {discrepancy.otherValue}
                      </p>
                      <p className="text-xs text-red-600">
                        Source: {discrepancy.otherSource}
                      </p>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      {discrepancy.type.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <Link
                  href="/student/verify"
                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
                >
                  Verify Details Now
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Recent Requests */}
        {verificationRequests && verificationRequests.length > 0 && (
          <div className="mt-8 bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Recent Verification Requests
              </h3>
              <div className="space-y-3">
                {verificationRequests.slice(0, 5).map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-3 border rounded-md">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {request.requestType.replace('_', ' ')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(request.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        request.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                        request.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {request.status}
                      </span>
                      <span className="text-sm text-gray-500">
                        ₦{(request.amount / 100).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <Link
            href="/student/verify"
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors text-center"
          >
            {hasDiscrepancies ? 'Fix Discrepancies' : 'Verify Details'}
          </Link>
          <Link
            href="/student/profile"
            className="border border-gray-300 text-gray-700 px-6 py-3 rounded-md hover:bg-gray-50 transition-colors text-center"
          >
            Update Profile
          </Link>
        </div>
      </div>
    </div>
  )
}



