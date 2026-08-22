require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hrEmail = 'hr@dayflow.com';

  const existingHR = await prisma.user.findUnique({
    where: { email: hrEmail }
  });

  if (existingHR) {
    console.log(`[Seed] HR account already exists: ${hrEmail}`);
    return;
  }

  const passwordHash = await bcrypt.hash('HRPassword123!', 10);

  const hrUser = await prisma.user.create({
    data: {
      email: hrEmail,
      passwordHash,
      role: 'HR',
      isActive: true,
      employee: {
        create: {
          employeeCode: 'EMP-HR-0001',
          firstName: 'HR',
          lastName: 'Admin',
          department: 'Human Resources',
          designation: 'HR Lead',
          joiningDate: new Date()
        }
      }
    },
    include: { employee: true }
  });

  console.log('[Seed] Default HR account created successfully!');
  console.log('       Email: hr@dayflow.com');
  console.log('       Password: HRPassword123!');
  console.log('       User ID:', hrUser.id);
  console.log('       Employee ID:', hrUser.employee?.id);
}

main()
  .catch((e) => {
    console.error('[Seed Error]:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
