'use client'

import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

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

export default function StudentProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<StudentProfile>>({})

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

  const { data: profile, isLoading, refetch } = useQuery<StudentProfile>({
    queryKey: ['studentProfile'],
    queryFn: async () => {
      const response = await fetch('/api/student/profile')
      if (!response.ok) throw new Error('Failed to fetch profile')
      return response.json()
    },
    enabled: !!session
  })

  useEffect(() => {
    if (profile) {
      // Use setTimeout to avoid synchronous setState in effect
      setTimeout(() => {
        setFormData(profile)
      }, 0)
    }
  }, [profile])

  const handleInputChange = (field: keyof StudentProfile, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = async () => {
    try {
      const response = await fetch('/api/student/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setIsEditing(false)
        refetch()
      } else {
        alert('Failed to update profile')
      }
    } catch {
      alert('Error updating profile')
    }
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!session || (session.user as any)?.role !== 'STUDENT') {
    return null
  }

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
                {profile?.firstName} {profile?.lastName}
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
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Student Profile</h1>
              <div className="flex space-x-3">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleSave}
                      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false)
                        setFormData(profile || {})
                      }}
                      className="border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Edit Profile
                  </button>
                )}
              </div>
            </div>

            {/* Profile Sections */}
            <div className="space-y-8">
              {/* School Records */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">School Records</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.schoolFirstName || ''}
                        onChange={(e) => handleInputChange('schoolFirstName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.schoolFirstName}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.schoolLastName || ''}
                        onChange={(e) => handleInputChange('schoolLastName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.schoolLastName}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Middle Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.schoolMiddleName || ''}
                        onChange={(e) => handleInputChange('schoolMiddleName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.schoolMiddleName || 'N/A'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date of Birth
                    </label>
                    {isEditing ? (
                      <input
                        type="date"
                        value={formData.schoolDateOfBirth ? formData.schoolDateOfBirth.split('T')[0] : ''}
                        onChange={(e) => handleInputChange('schoolDateOfBirth', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">
                        {profile?.schoolDateOfBirth ? new Date(profile.schoolDateOfBirth).toLocaleDateString() : 'N/A'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Gender
                    </label>
                    {isEditing ? (
                      <select
                        value={formData.schoolGender || ''}
                        onChange={(e) => handleInputChange('schoolGender', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.schoolGender}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State of Origin
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.schoolStateOfOrigin || ''}
                        onChange={(e) => handleInputChange('schoolStateOfOrigin', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.schoolStateOfOrigin}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* NIN Records */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">NIN Records</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.ninFirstName || ''}
                        onChange={(e) => handleInputChange('ninFirstName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.ninFirstName || 'Not available'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.ninLastName || ''}
                        onChange={(e) => handleInputChange('ninLastName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.ninLastName || 'Not available'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      NIN Number
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.ninNumber || ''}
                        onChange={(e) => handleInputChange('ninNumber', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.ninNumber || 'Not available'}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* WAEC Records */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">WAEC Records</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.waecFirstName || ''}
                        onChange={(e) => handleInputChange('waecFirstName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.waecFirstName || 'Not available'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.waecLastName || ''}
                        onChange={(e) => handleInputChange('waecLastName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.waecLastName || 'Not available'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      WAEC Number
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.waecNumber || ''}
                        onChange={(e) => handleInputChange('waecNumber', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.waecNumber || 'Not available'}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* NIMC Records */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">NIMC Records</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.nimcFirstName || ''}
                        onChange={(e) => handleInputChange('nimcFirstName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.nimcFirstName || 'Not available'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.nimcLastName || ''}
                        onChange={(e) => handleInputChange('nimcLastName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.nimcLastName || 'Not available'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      NIMC Number
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.nimcNumber || ''}
                        onChange={(e) => handleInputChange('nimcNumber', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-900">{profile?.nimcNumber || 'Not available'}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}



