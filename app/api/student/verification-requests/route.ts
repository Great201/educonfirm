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

    const requests = await prisma.verificationRequest.findMany({
      where: { userId: session.user.id },
      include: {
        payment: true,
        nameDiscrepancies: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(requests)
  } catch (error) {
    console.error('Error fetching verification requests:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    
    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { school: true }
    })

    if (!user || !user.schoolId) {
      return NextResponse.json({ error: 'User or school not found' }, { status: 404 })
    }

    // Get verification fee from system config
    const config = await prisma.systemConfig.findUnique({
      where: { key: 'verification_fee' }
    })
    
    const amount = config ? Math.round(parseFloat(config.value) * 100) : 250000 // Default 2500 NGN in kobo

    // Create verification request
    const verificationRequest = await prisma.verificationRequest.create({
      data: {
        userId: session.user.id,
        schoolId: user.schoolId,
        status: 'PENDING',
        requestType: body.requestType || 'NAME_VERIFICATION',
        description: body.description || 'Name discrepancies verification request',
        amount: amount,
        paymentStatus: 'PENDING'
      }
    })

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        verificationRequestId: verificationRequest.id,
        amount: amount,
        currency: 'NGN',
        status: 'PENDING',
        paymentReference: `TXN_${session.user.matricNumber}_${Date.now()}`
      }
    })

    // Update verification request with payment reference
    await prisma.verificationRequest.update({
      where: { id: verificationRequest.id },
      data: { paymentReference: payment.paymentReference }
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'VERIFICATION_REQUEST_CREATED',
        entity: 'VerificationRequest',
        entityId: verificationRequest.id,
        details: {
          requestType: verificationRequest.requestType,
          amount: amount,
          paymentReference: payment.paymentReference
        }
      }
    })

    return NextResponse.json({
      ...verificationRequest,
      paymentReference: payment.paymentReference,
      amount: amount
    })
  } catch (error) {
    console.error('Error creating verification request:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}



