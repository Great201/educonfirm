// NextAuth type definitions

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: string
      matricNumber?: string
      schoolId?: string
      departmentId?: string
    }
  }

  interface User {
    id: string
    email: string
    name: string
    role: string
    matricNumber?: string
    schoolId?: string
    departmentId?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: string
    matricNumber?: string
    schoolId?: string
    departmentId?: string
  }
}



