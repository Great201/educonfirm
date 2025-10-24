import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { ninNumber, firstName, lastName, dateOfBirth } = body

    if (!ninNumber) {
      return NextResponse.json({ error: 'NIN number required' }, { status: 400 })
    }

    // Mock NIN API response
    // In a real implementation, this would call the actual NIN API
    const mockNINData = {
      ninNumber,
      firstName: firstName || 'Jon', // Intentionally different to create discrepancy
      lastName: lastName || 'Doe',
      middleName: 'Micheal', // Intentionally different spelling
      dateOfBirth: dateOfBirth || '2000-05-16', // Intentionally different date
      gender: 'Male',
      stateOfOrigin: 'Lagos',
      lga: 'Ikeja',
      nationality: 'Nigerian',
      phoneNumber: '+2348012345678',
      address: '123 Lagos Street, Lagos',
      registrationDate: '2020-01-15',
      status: 'Active'
    }

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500))

    return NextResponse.json({
      success: true,
      data: mockNINData,
      discrepancies: [
        {
          field: 'firstName',
          provided: firstName || 'John',
          ninValue: 'Jon',
          type: 'NAME_MISMATCH'
        },
        {
          field: 'middleName',
          provided: 'Michael',
          ninValue: 'Micheal',
          type: 'NAME_MISMATCH'
        },
        {
          field: 'dateOfBirth',
          provided: dateOfBirth || '2000-05-15',
          ninValue: '2000-05-16',
          type: 'DATE_OF_BIRTH_MISMATCH'
        }
      ]
    })
  } catch (error) {
    console.error('Error verifying NIN:', error)
    return NextResponse.json({ error: 'Failed to verify NIN' }, { status: 500 })
  }
}




