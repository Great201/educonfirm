import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth'

// @ts-ignore - NextAuth 4.x compatibility issue with Next.js 16
const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }