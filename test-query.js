const postgres = require('postgres');

async function check() {
  const sql = postgres('postgresql://postgres:postgres@localhost:5432/stockanalysis');
  try {
    const res = await sql`
      SELECT s.symbol, s.name_ar, p.date, p.close, p.change_percent 
      FROM daily_prices p 
      JOIN stocks s ON p.stock_id = s.id 
      WHERE s.symbol IN ('2222', '1120') 
      ORDER BY p.date DESC LIMIT 4
    `;
    console.log("Latest prices:", res);
  } finally {
    await sql.end();
  }
}
check();
