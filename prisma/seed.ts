import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Clear existing data
  console.log('🧹 Clearing existing data...')
  await prisma.auditLog.deleteMany()
  await prisma.nameDiscrepancy.deleteMany()
  await prisma.payment.deleteMany()
  await prisma.verificationRequest.deleteMany()
  await prisma.studentProfile.deleteMany()
  await prisma.user.deleteMany()
  await prisma.department.deleteMany()
  await prisma.school.deleteMany()
  await prisma.systemConfig.deleteMany()

  // Create schools
  console.log('🏫 Creating schools...')
  const universityOfLagos = await prisma.school.create({
    data: {
      name: 'University of Lagos',
      code: 'UNILAG',
      apiUrl: 'https://api.unilag.edu.ng',
      apiKey: 'mock-unilag-api-key',
    }
  })

  const universityOfIbadan = await prisma.school.create({
    data: {
      name: 'University of Ibadan',
      code: 'UI',
      apiUrl: 'https://api.ui.edu.ng',
      apiKey: 'mock-ui-api-key',
    }
  })

  // Create departments
  console.log('🏢 Creating departments...')
  const computerScience = await prisma.department.create({
    data: {
      name: 'Computer Science',
      code: 'CSC',
      schoolId: universityOfLagos.id,
    }
  })

  const electricalEngineering = await prisma.department.create({
    data: {
      name: 'Electrical Engineering',
      code: 'EEE',
      schoolId: universityOfLagos.id,
    }
  })

  await prisma.department.create({
    data: {
      name: 'Medicine',
      code: 'MED',
      schoolId: universityOfIbadan.id,
    }
  })

  // Create admin user
  console.log('👤 Creating admin user...')
  const hashedPassword = await bcrypt.hash('admin123', 12)
  
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@educonfirm.com',
      password: hashedPassword,
      role: 'ADMIN',
      schoolId: universityOfLagos.id,
    }
  })

  // Create sample student users
  console.log('🎓 Creating student users...')
  const student1 = await prisma.user.create({
    data: {
      email: 'student1@unilag.edu.ng',
      matricNumber: '180401001',
      password: await bcrypt.hash('student123', 12),
      role: 'STUDENT',
      schoolId: universityOfLagos.id,
      departmentId: computerScience.id,
    }
  })

  const student2 = await prisma.user.create({
    data: {
      email: 'student2@unilag.edu.ng',
      matricNumber: '180401002',
      password: await bcrypt.hash('student123', 12),
      role: 'STUDENT',
      schoolId: universityOfLagos.id,
      departmentId: electricalEngineering.id,
    }
  })

  // Create student profiles with discrepancies
  console.log('📋 Creating student profiles...')
  await prisma.studentProfile.create({
    data: {
      userId: student1.id,
      firstName: 'John',
      lastName: 'Doe',
      middleName: 'Michael',
      dateOfBirth: new Date('2000-05-15'),
      gender: 'Male',
      stateOfOrigin: 'Lagos',
      phoneNumber: '+2348012345678',
      
      // School data (matches)
      schoolFirstName: 'John',
      schoolLastName: 'Doe',
      schoolMiddleName: 'Michael',
      schoolDateOfBirth: new Date('2000-05-15'),
      schoolGender: 'Male',
      schoolStateOfOrigin: 'Lagos',
      
      // NIN data (has discrepancies)
      ninFirstName: 'Jon', // Missing 'h'
      ninLastName: 'Doe',
      ninMiddleName: 'Micheal', // Missing 'l'
      ninDateOfBirth: new Date('2000-05-16'), // Different date
      ninGender: 'Male',
      ninStateOfOrigin: 'Lagos',
      ninNumber: '12345678901',
      
      // WAEC data (has discrepancies)
      waecFirstName: 'John',
      waecLastName: 'Doe',
      waecMiddleName: 'Michael',
      waecDateOfBirth: new Date('2000-05-15'),
      waecGender: 'M', // Different format
      waecStateOfOrigin: 'Lagos State', // Different format
      waecNumber: 'WAEC123456789',
    }
  })

  await prisma.studentProfile.create({
    data: {
      userId: student2.id,
      firstName: 'Jane',
      lastName: 'Smith',
      middleName: 'Elizabeth',
      dateOfBirth: new Date('1999-08-22'),
      gender: 'Female',
      stateOfOrigin: 'Abuja',
      phoneNumber: '+2348012345679',
      
      // School data
      schoolFirstName: 'Jane',
      schoolLastName: 'Smith',
      schoolMiddleName: 'Elizabeth',
      schoolDateOfBirth: new Date('1999-08-22'),
      schoolGender: 'Female',
      schoolStateOfOrigin: 'Abuja',
      
      // NIN data (matches)
      ninFirstName: 'Jane',
      ninLastName: 'Smith',
      ninMiddleName: 'Elizabeth',
      ninDateOfBirth: new Date('1999-08-22'),
      ninGender: 'Female',
      ninStateOfOrigin: 'Abuja',
      ninNumber: '12345678902',
      
      // WAEC data (has discrepancies)
      waecFirstName: 'Jane',
      waecLastName: 'Smith',
      waecMiddleName: 'Elizabeth',
      waecDateOfBirth: new Date('1999-08-22'),
      waecGender: 'F', // Different format
      waecStateOfOrigin: 'FCT', // Different format
      waecNumber: 'WAEC123456790',
    }
  })

  // Get student profiles for creating discrepancies
  const student1Profile = await prisma.studentProfile.findUnique({
    where: { userId: student1.id }
  })

  const student2Profile = await prisma.studentProfile.findUnique({
    where: { userId: student2.id }
  })

  // Create verification requests
  console.log('📝 Creating verification requests...')
  const verificationRequest1 = await prisma.verificationRequest.create({
    data: {
      userId: student1.id,
      schoolId: universityOfLagos.id,
      status: 'PENDING',
      requestType: 'NAME_VERIFICATION',
      description: 'Name discrepancies detected between school records and NIN',
      amount: 250000, // 2500 NGN in kobo
    }
  })

  const verificationRequest2 = await prisma.verificationRequest.create({
    data: {
      userId: student2.id,
      schoolId: universityOfLagos.id,
      status: 'PENDING',
      requestType: 'NAME_VERIFICATION',
      description: 'Name discrepancies detected between school records and WAEC',
      amount: 250000, // 2500 NGN in kobo
    }
  })

  // Create name discrepancies
  console.log('⚠️ Creating name discrepancies...')
  if (student1Profile) {
    await prisma.nameDiscrepancy.create({
      data: {
        studentProfileId: student1Profile.id,
        verificationRequestId: verificationRequest1.id,
        type: 'NAME_MISMATCH',
        field: 'firstName',
        schoolValue: 'John',
        otherValue: 'Jon',
        otherSource: 'NIN',
      }
    })

    await prisma.nameDiscrepancy.create({
      data: {
        studentProfileId: student1Profile.id,
        verificationRequestId: verificationRequest1.id,
        type: 'NAME_MISMATCH',
        field: 'middleName',
        schoolValue: 'Michael',
        otherValue: 'Micheal',
        otherSource: 'NIN',
      }
    })

    await prisma.nameDiscrepancy.create({
      data: {
        studentProfileId: student1Profile.id,
        verificationRequestId: verificationRequest1.id,
        type: 'DATE_OF_BIRTH_MISMATCH',
        field: 'dateOfBirth',
        schoolValue: '2000-05-15',
        otherValue: '2000-05-16',
        otherSource: 'NIN',
      }
    })
  }

  if (student2Profile) {
    await prisma.nameDiscrepancy.create({
      data: {
        studentProfileId: student2Profile.id,
        verificationRequestId: verificationRequest2.id,
        type: 'GENDER_MISMATCH',
        field: 'gender',
        schoolValue: 'Female',
        otherValue: 'F',
        otherSource: 'WAEC',
      }
    })

    await prisma.nameDiscrepancy.create({
      data: {
        studentProfileId: student2Profile.id,
        verificationRequestId: verificationRequest2.id,
        type: 'STATE_OF_ORIGIN_MISMATCH',
        field: 'stateOfOrigin',
        schoolValue: 'Abuja',
        otherValue: 'FCT',
        otherSource: 'WAEC',
      }
    })
  }

  // Create payments
  console.log('💳 Creating payments...')
  await prisma.payment.create({
    data: {
      verificationRequestId: verificationRequest1.id,
      amount: 250000, // 2500 NGN in kobo
      currency: 'NGN',
      status: 'PENDING',
      paymentReference: 'TXN_180401001_001',
    }
  })

  await prisma.payment.create({
    data: {
      verificationRequestId: verificationRequest2.id,
      amount: 250000, // 2500 NGN in kobo
      currency: 'NGN',
      status: 'PENDING',
      paymentReference: 'TXN_180401002_001',
    }
  })

  // Create audit logs
  console.log('📊 Creating audit logs...')
  await prisma.auditLog.create({
    data: {
      userId: student1.id,
      action: 'STUDENT_REGISTERED',
      entity: 'User',
      details: {
        matricNumber: '180401001',
        school: 'University of Lagos',
        department: 'Computer Science'
      }
    }
  })

  await prisma.auditLog.create({
    data: {
      userId: student2.id,
      action: 'STUDENT_REGISTERED',
      entity: 'User',
      details: {
        matricNumber: '180401002',
        school: 'University of Lagos',
        department: 'Electrical Engineering'
      }
    }
  })

  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      action: 'ADMIN_LOGIN',
      entity: 'User',
      details: {
        email: 'admin@educonfirm.com',
        timestamp: new Date().toISOString()
      }
    }
  })

  // Create system configuration
  console.log('⚙️ Creating system configuration...')
  await prisma.systemConfig.create({
    data: {
      key: 'verification_fee',
      value: '2500.00',
    }
  })

  await prisma.systemConfig.create({
    data: {
      key: 'max_verification_days',
      value: '7',
    }
  })

  await prisma.systemConfig.create({
    data: {
      key: 'notification_email',
      value: 'noreply@educonfirm.com',
    }
  })

  console.log('✅ Database seeded successfully!')
  console.log('📊 Created:')
  console.log(`   - 2 Schools (UNILAG, UI)`)
  console.log(`   - 3 Departments (Computer Science, Electrical Engineering, Medicine)`)
  console.log(`   - 1 Admin user (admin@educonfirm.com)`)
  console.log(`   - 2 Student users (student1@unilag.edu.ng, student2@unilag.edu.ng)`)
  console.log(`   - 2 Student profiles with sample discrepancies`)
  console.log(`   - 2 Verification requests`)
  console.log(`   - 5 Name discrepancies`)
  console.log(`   - 2 Sample payments`)
  console.log(`   - 3 Audit logs`)
  console.log(`   - 3 System configuration entries`)
  console.log('')
  console.log('🔑 Test Credentials:')
  console.log('   Admin: admin@educonfirm.com / admin123')
  console.log('   Student 1: 180401001 / student123')
  console.log('   Student 2: 180401002 / student123')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
