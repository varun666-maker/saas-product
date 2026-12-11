import { PrismaClient, WorkerStatus, KycStatus, JobStatus, SenderType, TxnType, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data in correct order to avoid foreign key violations
  console.log('Clearing old records...');
  await prisma.feedback.deleteMany();
  await prisma.dispute.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.jobTimeline.deleteMany();
  await prisma.job.deleteMany();
  await prisma.walletTransaction.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.workerKYC.deleteMany();
  await prisma.worker.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.admin.deleteMany();

  // 1. Seed Admin
  console.log('Seeding Admin...');
  const passwordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.create({
    data: {
      email: 'admin@homeserv.com',
      passwordHash,
      name: 'Jane Doe (Super)',
      role: UserRole.SUPERADMIN,
    },
  });
  console.log(`- Seeded Admin: ${admin.email}`);

  // 2. Seed Customers
  console.log('Seeding Customers...');
  const customerAlice = await prisma.customer.create({
    data: {
      name: 'Alice Smith',
      phone: '+919876543215',
      location: 'Mysore, Karnataka',
      rating: 4.8,
    },
  });
  const customerBob = await prisma.customer.create({
    data: {
      name: 'Bob Johnson',
      phone: '+919876543216',
      rating: 4.5,
    },
  });
  const customerRahul = await prisma.customer.create({
    data: {
      name: 'Rahul Gupta',
      phone: '+919876543217',
      rating: 4.2,
    },
  });
  console.log(`- Seeded ${[customerAlice, customerBob, customerRahul].length} Customers`);

  // 3. Seed Workers & Wallets
  console.log('Seeding Workers and Wallets...');
  
  // Worker 1: Active Plumber
  const workerRajesh = await prisma.worker.create({
    data: {
      name: 'Rajesh Kumar',
      phone: '+919876543210',
      category: 'Plumbing',
      experience: 8,
      rating: 4.8,
      completedJobs: 34,
      isAvailable: true,
      status: WorkerStatus.ACTIVE,
      skills: ['Pipe Fixing', 'Tap Installation', 'Leak Detection'],
      lastLat: 19.076,
      lastLng: 72.877,
    },
  });
  const kycRajesh = await prisma.workerKYC.create({
    data: {
      workerId: workerRajesh.id,
      documentType: 'Aadhaar Card',
      documentUrl: '/uploads/kyc_rajesh.pdf',
      status: KycStatus.APPROVED,
      reviewedByAdmin: admin.id,
    },
  });
  const walletRajesh = await prisma.wallet.create({
    data: {
      workerId: workerRajesh.id,
      balance: 1500.0,
      transactions: {
        create: [
          {
            amount: 1500.0,
            type: TxnType.CREDIT,
            description: 'Initial balance transfer from completed jobs',
          },
        ],
      },
    },
  });

  // Worker 2: Active Electrician
  const workerSuresh = await prisma.worker.create({
    data: {
      name: 'Suresh Sharma',
      phone: '+919876543211',
      category: 'Electrical',
      experience: 5,
      rating: 4.6,
      completedJobs: 21,
      isAvailable: true,
      status: WorkerStatus.ACTIVE,
      skills: ['Short Circuit Repair', 'House Wiring', 'Appliance Setup'],
      lastLat: 19.122,
      lastLng: 72.895,
    },
  });
  await prisma.workerKYC.create({
    data: {
      workerId: workerSuresh.id,
      documentType: 'PAN Card',
      documentUrl: '/uploads/kyc_suresh.pdf',
      status: KycStatus.APPROVED,
      reviewedByAdmin: admin.id,
    },
  });
  await prisma.wallet.create({
    data: {
      workerId: workerSuresh.id,
      balance: 800.0,
      transactions: {
        create: [
          {
            amount: 800.0,
            type: TxnType.CREDIT,
            description: 'Earnings for electrical installation',
          },
        ],
      },
    },
  });

  // Worker 3: Pending Cleaner
  const workerMike = await prisma.worker.create({
    data: {
      name: 'Mike Ross',
      phone: '+919876543222',
      category: 'Cleaning',
      experience: 2,
      rating: 0.0,
      completedJobs: 0,
      isAvailable: false,
      status: WorkerStatus.PENDING,
      skills: ['Deep Cleaning', 'Sanitization'],
    },
  });
  await prisma.workerKYC.create({
    data: {
      workerId: workerMike.id,
      documentType: 'Aadhaar Card',
      documentUrl: '/uploads/kyc_mike.pdf',
      status: KycStatus.PENDING,
    },
  });
  await prisma.wallet.create({
    data: {
      workerId: workerMike.id,
      balance: 0.0,
    },
  });

  console.log(`- Seeded ${[workerRajesh, workerSuresh, workerMike].length} Workers and Wallets`);

  // 4. Seed Jobs, Timelines, Payments & Disputes
  console.log('Seeding Jobs and history...');

  // Job 1: Completed plumbing job
  const job1 = await prisma.job.create({
    data: {
      categoryId: 1,
      categoryName: 'Plumbing',
      description: 'Leakage in bathroom washbasin pipe',
      status: JobStatus.CLOSED,
      price: 450.0,
      address: 'Sector 15, Vashi, Navi Mumbai',
      lat: 19.074,
      lng: 72.998,
      urgency: false,
      currentStep: 5,
      customerId: customerAlice.id,
      workerId: workerRajesh.id,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      timeline: {
        create: [
          { status: 'Job Posted', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000) },
          { status: 'Worker Accepted', timestamp: new Date(Date.now() - 23.5 * 60 * 60 * 1000) },
          { status: 'Worker En Route', timestamp: new Date(Date.now() - 23.2 * 60 * 60 * 1000) },
          { status: 'Work In Progress', timestamp: new Date(Date.now() - 23 * 60 * 60 * 1000) },
          { status: 'Completed', timestamp: new Date(Date.now() - 22.2 * 60 * 60 * 1000) },
        ],
      },
      payments: {
        create: [
          {
            amount: 450.0,
            status: 'COMPLETED',
            transactionId: 'TXN-9871A274',
            createdAt: new Date(Date.now() - 22.2 * 60 * 60 * 1000),
          },
        ],
      },
      feedbacks: {
        create: [
          {
            rating: 5,
            comment: 'Very professional and quick service!',
            submittedBy: SenderType.CUSTOMER,
          },
        ],
      },
    },
  });

  // Job 2: Ongoing electrical job (Started)
  const job2 = await prisma.job.create({
    data: {
      categoryId: 2,
      categoryName: 'Electrical',
      description: 'Living room ceiling fan installation and switch check',
      status: JobStatus.WORK_STARTED,
      price: 600.0,
      address: 'Mount Mary Road, Bandra West, Mumbai',
      lat: 19.046,
      lng: 72.825,
      urgency: true,
      currentStep: 3,
      customerId: customerBob.id,
      workerId: workerSuresh.id,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      timeline: {
        create: [
          { status: 'Job Posted', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) },
          { status: 'Worker Accepted', timestamp: new Date(Date.now() - 1.8 * 60 * 60 * 1000) },
          { status: 'Worker En Route', timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000) },
          { status: 'Work In Progress', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000) },
        ],
      },
      messages: {
        create: [
          { sender: SenderType.CUSTOMER, text: 'Hi Suresh, when will you reach?' },
          { sender: SenderType.WORKER, text: 'I am on the way, will reach in 10 mins.' },
        ],
      },
    },
  });

  // Job 3: Open cleaning job (Unassigned)
  const job3 = await prisma.job.create({
    data: {
      categoryId: 3,
      categoryName: 'Cleaning',
      description: 'Full house deep cleaning before housewarming party',
      status: JobStatus.OPEN,
      price: 800.0,
      address: 'Hinjewadi Phase 1, Pune',
      lat: 18.591,
      lng: 73.74,
      urgency: false,
      currentStep: 0,
      customerId: customerRahul.id,
      createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 mins ago
      timeline: {
        create: [
          { status: 'Job Posted', timestamp: new Date(Date.now() - 30 * 60 * 1000) },
        ],
      },
    },
  });

  console.log(`- Seeded ${[job1, job2, job3].length} Jobs`);

  // 5. Seed Disputes
  console.log('Seeding Disputes...');
  await prisma.dispute.create({
    data: {
      jobId: job1.id,
      raisedBy: SenderType.CUSTOMER,
      reason: 'Plumber charged 50 extra for materials without bill',
      status: 'PENDING',
    },
  });
  console.log('- Seeded 1 Dispute');

  // 6. Seed Suppliers
  console.log('Seeding Suppliers/Stores...');
  const s1 = await prisma.supplier.create({
    data: {
      name: 'Metro Plumbing Supplies',
      category: 'Plumbing & Hardware',
      distance: '1.2 km',
      discount: '15% OFF',
    },
  });
  const s2 = await prisma.supplier.create({
    data: {
      name: 'Apex Electricals',
      category: 'Electrical & Lights',
      distance: '2.5 km',
      discount: '10% OFF',
    },
  });
  const s3 = await prisma.supplier.create({
    data: {
      name: 'CleanForce Tools',
      category: 'Cleaning Equipment',
      distance: '3.1 km',
      discount: '12% OFF',
    },
  });
  console.log(`- Seeded ${[s1, s2, s3].length} Suppliers`);

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
