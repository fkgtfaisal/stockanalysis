const postgres = require('postgres');

async function main() {
  const sql = postgres('postgresql://postgres:postgres@localhost:5432/postgres');
  try {
    await sql`CREATE DATABASE stockanalysis;`;
    console.log('Database created');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('Database already exists');
    } else {
      console.error(err);
    }
  } finally {
    await sql.end();
  }
}

main();
