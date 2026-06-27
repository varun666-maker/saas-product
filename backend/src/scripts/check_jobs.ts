import prisma from '../services/prisma';

async function main() {
  const jobs = await prisma.job.findMany({
    include: {
      worker: true,
      customer: true
    }
  });
  console.log("=== JOBS IN DATABASE ===");
  jobs.forEach(job => {
    console.log(`ID: ${job.id} | Desc: ${job.description?.slice(0, 30)} | Status: ${job.status} | Category: ${job.categoryName} | Worker: ${job.worker?.name || 'None'}`);
  });

  const workers = await prisma.worker.findMany();
  console.log("=== WORKERS IN DATABASE ===");
  workers.forEach(w => {
    console.log(`ID: ${w.id} | Name: ${w.name} | Status: ${w.status} | Category: ${w.category} | Phone: ${w.phone}`);
  });
}

main().catch(err => console.error(err));
