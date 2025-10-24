<!-- 43a391c3-1edb-4ee4-8325-d265d33db0f6 818cd23b-b28a-4cff-a70d-7d1ea2aece8d -->
# EduConfirm NYSC Verification Platform MVP

## Architecture Overview

**Full-stack Next.js application** with PostgreSQL database, NextAuth for SSO, Paystack for payments, and modular API integration layer for school/NIN/NIMC systems.

## Database Schema & Backend Setup

**Database**: PostgreSQL with Prisma ORM

Key Models:

- `School` - University/institution details
- `Department` - School departments
- `User` - Students and admin accounts (role-based)
- `StudentProfile` - Student details (matric number, names from different sources)
- `VerificationRequest` - Track student verification status
- `Payment` - Payment records linked to verification requests
- `NameDiscrepancy` - Detected mismatches between platforms
- `AuditLog` - Track all changes for admin visibility

**API Routes** (`app/api/`):

- `/auth/[...nextauth]` - NextAuth SSO integration
- `/student/*` - Student profile, verification endpoints
- `/admin/*` - Admin dashboard APIs
- `/integrations/*` - School API, NIN API stubs (for future integration)
- `/payments/*` - Paystack webhook and payment verification

## Authentication System

**NextAuth.js** with custom credential provider:

- Students login via matric number + password (school credentials)
- SSO flow: Authenticate against school API endpoint
- Admin users have separate admin role in database
- Session management with JWT tokens
- Protected routes using middleware

## Student Portal Pages

### 1. Landing Page (`/`)

- Hero section explaining the service
- Benefits: save time, money, stress
- Call-to-action: "Verify Your Details Now"
- Testimonials section (placeholder for MVP)

### 2. Student Login (`/login`)

- Matric number input
- Password field
- "Login with School Credentials" button
- Error handling for invalid credentials

### 3. Student Dashboard (`/student/dashboard`)

After login, students see:

- **Profile Overview Card**: Current name on school records
- **Verification Status Badge**: Pending/In Progress/Verified/Needs Action
- **Name Comparison Table**: 
  - School Name
  - NIN Name (fetch via API or manual entry for MVP)
  - NIMC Name (placeholder/manual)
  - Highlight discrepancies in red
- **Action Button**: "Request Verification" (triggers payment)
- **History Section**: Past verification requests

### 4. Verification Request Flow (`/student/verify`)

- Display detected discrepancies
- Fee breakdown (e.g., ₦2,500)
- Paystack payment integration
- After payment: Submit verification request
- Confirmation page with request ID

### 5. Profile Management (`/student/profile`)

- View all personal details from school
- Upload supporting documents (e.g., birth certificate, affidavit)
- Manual entry fields for NIN/NIMC data (until APIs are integrated)

## Admin Dashboard Pages

### 1. Admin Login (`/admin/login`)

- Separate admin authentication
- Role-based access control

### 2. Admin Overview (`/admin/dashboard`)

- **Statistics Cards**:
  - Total students registered
  - Pending verification requests
  - Completed verifications this month
  - Revenue generated
- **Recent Requests Table**: Latest 10 verification requests
- **Charts**: Verification trends, discrepancy types

### 3. Student Management (`/admin/students`)

- Searchable table of all students (paginated for 10k+ students)
- Filter by school, department, verification status
- View individual student details
- Notify affected students (send email/SMS alerts)

### 4. Verification Queue (`/admin/verifications`)

- List all pending verification requests
- Sort by date, student, urgency
- View discrepancy details per request
- Actions: Approve/Reject/Request More Info
- Update verification status (auto-notifies student)

### 5. Schools & Departments (`/admin/schools`)

- CRUD for schools and departments
- Configure school API credentials
- View students per school/department

### 6. Reports & Analytics (`/admin/reports`)

- Export verification data to CSV
- Financial reports (payments received)
- Discrepancy analytics (most common issues)

## Payment Integration

**Interswitch Web Checkout Integration** ([Docs](https://docs.interswitchgroup.com/docs/web-checkout)):

**Implementation Options**:

- **Inline Checkout** (Recommended for MVP): Payment widget opens in popup without page redirect
- **Web Redirect**: Navigate to Interswitch payment page

**Integration Flow**:

1. Include Interswitch inline checkout script: `<script src="https://newwebpay.qa.interswitchng.com/inline-checkout.js"></script>`
2. Initialize transaction when student clicks "Pay Now" using `window.webpayCheckout(request)`
3. Payment request includes: merchant_code, pay_item_id, txn_ref, amount (in minor - kobo), currency (566 for NGN)
4. After payment completion, callback function receives response
5. **Server-side verification** (REQUIRED): Make GET request to `https://qa.interswitchng.com/collections/api/v1/gettransaction.json` with merchantCode, transactionReference, and amount
6. Verify response code "00" (Approved) and amount matches before giving value
7. Webhook handler at `/api/payments/webhook` for transaction status updates
8. Update verification request status to "Paid"
9. Send confirmation email to student with payment reference
10. Store payment reference and transaction details in database

**Test Environment**: Use Interswitch test credentials and test cards for development

**Go Live**: Update script src to `https://newwebpay.interswitchng.com/inline-checkout.js` and use live credentials

## External API Integration Layer

### School API Integration

- Mock school API for development
- Real integration: Authenticate, fetch student data by matric number
- Endpoints: `/api/integrations/school/fetch-student`
- Handle errors gracefully (API down, student not found)

### NIN/NIMC API (Placeholder for MVP)

- Create stub functions for NIN verification
- Manual data entry fallback
- Documentation for future API integration
- Endpoints: `/api/integrations/nin/verify` (returns mock data initially)

## Scalability Considerations (10,000+ Students)

1. **Database Indexing**: Index on matric_number, email, school_id, verification_status
2. **Pagination**: All lists paginated (50 items per page)
3. **Caching**: Redis/Next.js cache for frequently accessed data (school lists, departments)
4. **API Rate Limiting**: Rate limit public endpoints to prevent abuse
5. **Optimized Queries**: Use Prisma select/include efficiently, avoid N+1 queries
6. **CDN**: Static assets served via Vercel CDN
7. **Database Connection Pooling**: Configure Prisma connection limits

## UI/UX Design

**Modern, clean interface** with:

- Tailwind CSS (already set up)
- Shadcn/ui components for consistency
- Responsive design (mobile-first)
- Loading states and skeleton screens
- Toast notifications for actions
- Accessible (ARIA labels, keyboard navigation)

## Key Dependencies to Add

```json
{
  "prisma": "^5.x",
  "@prisma/client": "^5.x",
  "next-auth": "^4.x",
  "zod": "^3.x",
  "react-hook-form": "^7.x",
  "@tanstack/react-query": "^5.x",
  "date-fns": "^3.x",
  "recharts": "^2.x" (for admin charts)
}
```

## Environment Variables

`.env.local` configuration:

```
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
SCHOOL_API_URL=
SCHOOL_API_KEY=
NIN_API_URL=
NIN_API_KEY=
```

## Implementation Priority

1. Database schema + Prisma setup
2. Authentication (NextAuth + school SSO)
3. Student portal (login, dashboard, profile comparison)
4. Payment integration (Paystack)
5. Verification request flow
6. Admin dashboard (overview, students, verifications)
7. Mock school API integration
8. Email notifications
9. Admin analytics & reports
10. Testing & deployment

## Future Enhancements (Post-MVP)

- Real NIN/NIMC API integration (after securing access)
- SMS notifications via Twilio
- Bulk student import for admins
- Advanced analytics dashboard
- Multi-university support with custom branding
- Mobile app (React Native)
- Document verification using OCR

### To-dos

- [ ] Set up PostgreSQL database and Prisma ORM with complete schema (User, StudentProfile, School, Department, VerificationRequest, Payment, etc.)
- [ ] Implement NextAuth.js with school SSO credential provider and role-based access control
- [ ] Build student pages: landing page, login, dashboard with name comparison, profile management
- [ ] Integrate Interswitch payment gateway with webhook handler and payment verification flow
- [ ] Implement verification request workflow: detect discrepancies, payment trigger, status tracking
- [ ] Build admin dashboard: overview, student management, verification queue, analytics
- [ ] Create integration layer with mock school API and NIN API stubs for future implementation
- [ ] Implement email notification system for verification status updates and admin alerts
- [ ] Add pagination, database indexing, caching, and performance optimizations for 10k+ students