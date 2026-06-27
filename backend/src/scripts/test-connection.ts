import prisma from '../services/prisma';

async function main() {
  console.log('🔄 Attempting to connect to the database...');
  try {
    // Perform a simple raw query to check the database connection
    const result = await prisma.$queryRaw`SELECT 1 as connected`;
    console.log('✅ Connection test successful!', result);
    console.log('🎉 Successfully connected to your Supabase PostgreSQL database!');
  } catch (error) {
    console.error('❌ Failed to connect to the database.');
    console.error('--------------------------------------------------');
    console.error(error);
    console.error('--------------------------------------------------');
    console.error('💡 Troubleshooting tips:');
    console.error('1. Check that your DATABASE_URL in backend/.env is correct.');
    console.error('2. Make sure your password doesn\'t contain special characters that aren\'t URL-encoded.');
    console.error('3. Verify that your database is running and accepting connections in your Supabase Dashboard.');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
