import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { transactionRef } = body

    if (!transactionRef) {
      return NextResponse.json({ error: 'Transaction reference required' }, { status: 400 })
    }

    // Find the payment by reference
    const payment = await prisma.payment.findUnique({
      where: { paymentReference: transactionRef },
      include: {
        verificationRequest: {
          include: {
            user: true
          }
        }
      }
    })

    if (!payment) {
      return NextResponse.json({ 
        success: false, 
        message: 'Payment not found' 
      }, { status: 404 })
    }

    // In a real implementation, you would verify with Interswitch API here
    // For now, we'll simulate a successful verification
    const isPaymentSuccessful = true // This would be determined by Interswitch API response

    if (isPaymentSuccessful) {
      // Update payment status
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'COMPLETED',
          interswitchTxnRef: transactionRef,
          interswitchResponseCode: '00',
          interswitchResponseDescription: 'Approved',
          processedAt: new Date()
        }
      })

      // Update verification request status
      await prisma.verificationRequest.update({
        where: { id: payment.verificationRequestId },
        data: {
          paymentStatus: 'COMPLETED',
          status: 'IN_PROGRESS'
        }
      })

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId: payment.verificationRequest.userId,
          action: 'PAYMENT_COMPLETED',
          entity: 'Payment',
          entityId: payment.id,
          details: {
            transactionRef: transactionRef,
            amount: payment.amount,
            status: 'COMPLETED'
          }
        }
      })

      return NextResponse.json({ 
        success: true, 
        message: 'Payment verified successfully',
        paymentId: payment.id,
        verificationRequestId: payment.verificationRequestId
      })
    } else {
      // Update payment status as failed
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'FAILED',
          interswitchTxnRef: transactionRef,
          interswitchResponseCode: '01',
          interswitchResponseDescription: 'Declined',
          processedAt: new Date()
        }
      })

      return NextResponse.json({ 
        success: false, 
        message: 'Payment verification failed' 
      })
    }
  } catch (error) {
    console.error('Error verifying payment:', error)
    return NextResponse.json({ 
      success: false, 
      message: 'Internal server error' 
    }, { status: 500 })
  }
}



