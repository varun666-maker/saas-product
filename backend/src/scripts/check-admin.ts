import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const admins = await prisma.admin.findMany();
  console.log('Admins in DB:', admins.map(a => ({ id: a.id, email: a.email, name: a.name })));
  
  if (admins.length > 0) {
    const admin = admins[0];
    const isMatch = await bcrypt.compare('admin123', admin.passwordHash);
    console.log('Comparing "admin123" with hash:', admin.passwordHash);
    console.log('Match result:', isMatch);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
