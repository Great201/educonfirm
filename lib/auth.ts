// @ts-ignore - NextAuth 4.x compatibility issue with Next.js 16
import { NextAuthOptions } from 'next-auth'
// @ts-ignore - NextAuth 4.x compatibility issue with Next.js 16
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        matricNumber: { label: 'Matric Number', type: 'text' },
        password: { label: 'Password', type: 'password' },
        userType: { label: 'User Type', type: 'text' }
      },
      async authorize(credentials) {
        if (!credentials?.matricNumber || !credentials?.password) {
          return null
        }

        try {
          // For students, authenticate against school API
          if (credentials.userType === 'student') {
            const user = await prisma.user.findUnique({
              where: { matricNumber: credentials.matricNumber },
              include: {
                school: true,
                department: true,
                studentProfile: true
              }
            })

            if (!user || user.role !== 'STUDENT') {
              return null
            }

            // Verify password
            if (!user.password || !await bcrypt.compare(credentials.password, user.password)) {
              return null
            }

            return {
              id: user.id,
              email: user.email,
              name: user.studentProfile ? `${user.studentProfile.firstName} ${user.studentProfile.lastName}` : user.email,
              role: user.role,
              matricNumber: user.matricNumber || undefined,
              schoolId: user.schoolId || undefined,
              departmentId: user.departmentId || undefined,
            }
          }

          // For admin users, authenticate against database
          if (credentials.userType === 'admin') {
            const user = await prisma.user.findUnique({
              where: { email: credentials.matricNumber }, // Using matricNumber field for email in admin case
              include: {
                school: true,
                department: true
              }
            })

            if (!user || user.role !== 'ADMIN') {
              return null
            }

            if (!user.password || !await bcrypt.compare(credentials.password, user.password)) {
              return null
            }

            return {
              id: user.id,
              email: user.email,
              name: user.email,
              role: user.role,
              schoolId: user.schoolId || undefined,
              departmentId: user.departmentId || undefined,
            }
          }

          return null
        } catch (error) {
          console.error('Auth error:', error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.role = user.role
        token.matricNumber = user.matricNumber
        token.schoolId = user.schoolId
        token.departmentId = user.departmentId
      }
      return token
    },
    async session({ session, token }: any) {
      if (token) {
        session.user.id = token.sub!
        session.user.role = token.role as string
        if (token.matricNumber) {
          session.user.matricNumber = token.matricNumber as string
        }
        if (token.schoolId) {
          session.user.schoolId = token.schoolId as string
        }
        if (token.departmentId) {
          session.user.departmentId = token.departmentId as string
        }
      }
      return session
    }
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
}



