import { db } from '../lib/db/index';
import { stocks } from '../lib/db/schema';
import { ALL_SAUDI_STOCKS } from '../lib/data/market-list';
import { eq } from 'drizzle-orm';

async function syncStockNames() {
  console.log('Starting stock name synchronization...');
  
  const allStocks = await db.select().from(stocks);
  let updatedCount = 0;

  for (const s of allStocks) {
    const market = ALL_SAUDI_STOCKS.find(m => m.symbol === s.symbol);
    if (market && (s.nameAr !== market.nameAr || s.nameAr.match(/[A-Za-z]/))) {
      await db.update(stocks)
        .set({ nameAr: market.nameAr, nameEn: market.nameEn })
        .where(eq(stocks.id, s.id));
      console.log(`Updated ${s.symbol}: ${s.nameAr} -> ${market.nameAr}`);
      updatedCount++;
    }
  }

  console.log(`Synchronization complete. Updated ${updatedCount} stocks.`);
  process.exit(0);
}

syncStockNames().catch(err => {
  console.error(err);
  process.exit(1);
});
