import { NextResponse } from 'next/server'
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

    // Get student profile
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: session.user.id }
    })

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Get name discrepancies for this student
    const discrepancies = await prisma.nameDiscrepancy.findMany({
      where: { 
        studentProfileId: profile.id,
        isResolved: false
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(discrepancies)
  } catch (error) {
    console.error('Error fetching name discrepancies:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}



