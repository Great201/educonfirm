import { NextRequest, NextResponse } from 'next/server'
// @ts-ignore - NextAuth 4.x compatibility issue with Next.js 16
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: session.user.id }
    })

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    return NextResponse.json(profile)
  } catch (error) {
    console.error('Error fetching student profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    
    // Update the student profile
    const updatedProfile = await prisma.studentProfile.update({
      where: { userId: session.user.id },
      data: {
        schoolFirstName: body.schoolFirstName,
        schoolLastName: body.schoolLastName,
        schoolMiddleName: body.schoolMiddleName,
        schoolDateOfBirth: body.schoolDateOfBirth ? new Date(body.schoolDateOfBirth) : undefined,
        schoolGender: body.schoolGender,
        schoolStateOfOrigin: body.schoolStateOfOrigin,
        ninFirstName: body.ninFirstName,
        ninLastName: body.ninLastName,
        ninMiddleName: body.ninMiddleName,
        ninDateOfBirth: body.ninDateOfBirth ? new Date(body.ninDateOfBirth) : undefined,
        ninGender: body.ninGender,
        ninStateOfOrigin: body.ninStateOfOrigin,
        ninNumber: body.ninNumber,
        waecFirstName: body.waecFirstName,
        waecLastName: body.waecLastName,
        waecMiddleName: body.waecMiddleName,
        waecDateOfBirth: body.waecDateOfBirth ? new Date(body.waecDateOfBirth) : undefined,
        waecGender: body.waecGender,
        waecStateOfOrigin: body.waecStateOfOrigin,
        waecNumber: body.waecNumber,
        nimcFirstName: body.nimcFirstName,
        nimcLastName: body.nimcLastName,
        nimcMiddleName: body.nimcMiddleName,
        nimcDateOfBirth: body.nimcDateOfBirth ? new Date(body.nimcDateOfBirth) : undefined,
        nimcGender: body.nimcGender,
        nimcStateOfOrigin: body.nimcStateOfOrigin,
        nimcNumber: body.nimcNumber,
      }
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'PROFILE_UPDATED',
        entity: 'StudentProfile',
        entityId: updatedProfile.id,
        details: {
          updatedFields: Object.keys(body),
          timestamp: new Date().toISOString()
        }
      }
    })

    return NextResponse.json(updatedProfile)
  } catch (error) {
    console.error('Error updating student profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}



