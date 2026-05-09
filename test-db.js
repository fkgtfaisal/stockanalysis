const postgres = require('postgres');

async function test(host) {
  const sql = postgres(`postgresql://postgres:postgres@${host}:5432/stockanalysis`);
  try {
    const result = await sql`SELECT 1 as connected`;
    console.log(`Success with host: ${host}`, result);
  } catch (err) {
    console.error(`Failed with host ${host}:`, err.message);
  } finally {
    await sql.end();
  }
}

async function run() {
  await test('localhost');
  await test('127.0.0.1');
}

run();
