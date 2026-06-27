import prisma from '../services/prisma';

async function main() {
  console.log('--- ALL WORKERS ---');
  const workers = await prisma.worker.findMany({});
  console.log(JSON.stringify(workers, null, 2));

  console.log('--- ALL JOBS ---');
  const jobs = await prisma.job.findMany({});
  console.log(JSON.stringify(jobs, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
