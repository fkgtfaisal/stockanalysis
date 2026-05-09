import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(__dirname, '../../../.env.local') });

import { db } from '../lib/db';
import { stocks, dailyPrices } from '../lib/db/schema';
import * as fs from 'fs';
import * as https from 'https';

async function fetchHistory(symbol: string): Promise<any[]> {
  return new Promise((resolve) => {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}.SR?interval=1d&range=1y`;
    const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 10000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.chart.result && json.chart.result[0]) {
            const result = json.chart.result[0];
            const timestamps = result.timestamp;
            const quotes = result.indicators.quote[0];
            
            if (!timestamps || !quotes) {
              resolve([]);
              return;
            }

            const prices = [];
            for (let i = 0; i < timestamps.length; i++) {
              if (quotes.close[i] === null) continue;
              
              const date = new Date(timestamps[i] * 1000).toISOString().split('T')[0];
              const open = quotes.open[i];
              const high = quotes.high[i];
              const low = quotes.low[i];
              const close = quotes.close[i];
              const volume = quotes.volume[i] || 0;
              
              const prevClose = i > 0 ? quotes.close[i-1] : close;
              const changeAmount = close - prevClose;
              const changePercent = prevClose > 0 ? (changeAmount / prevClose) * 100 : 0;
              
              prices.push({
                date,
                open: open.toFixed(4),
                high: high.toFixed(4),
                low: low.toFixed(4),
                close: close.toFixed(4),
                previousClose: prevClose.toFixed(4),
                volume: volume.toString(),
                changeAmount: changeAmount.toFixed(4),
                changePercent: changePercent.toFixed(4)
              });
            }
            resolve(prices);
          } else {
            resolve([]);
          }
        } catch (e) {
          resolve([]);
        }
      });
    });
    req.on('error', () => resolve([]));
    req.on('timeout', () => {
      req.destroy();
      resolve([]);
    });
  });
}


import { sql } from 'drizzle-orm';

async function main() {
  console.log('Reading saudi-symbols.json...');
  const activeSymbols = JSON.parse(fs.readFileSync('saudi-symbols.json', 'utf8'));
  console.log(`Loaded ${activeSymbols.length} symbols.`);

  // Clear existing prices to replace with real 1y data
  console.log('Clearing old prices...');
  await db.delete(dailyPrices);
  console.log('Old prices cleared.');

  // Fix PostgreSQL sequence desync for stocks table
  console.log('Syncing stocks table sequence...');
  await db.execute(sql`SELECT setval(pg_get_serial_sequence('stocks', 'id'), coalesce(max(id),0) + 1, false) FROM stocks;`);

  let allPrices: any[] = [];
  
  for (let i = 0; i < activeSymbols.length; i++) {
    const s = activeSymbols[i];
    process.stdout.write(`Fetching ${s.symbol} (${i+1}/${activeSymbols.length})... `);
    
    // 1. Update or Insert Stock
    let stockId;
    const existing = await db.query.stocks.findFirst({
        where: (st, { eq }) => eq(st.symbol, s.symbol.toString())
    });

    if (existing) {
        stockId = existing.id;
    } else {
        const [inserted] = await db.insert(stocks).values({
            symbol: s.symbol.toString(),
            ticker: s.name.substring(0, 20),
            nameAr: s.name,
            nameEn: s.name,
        }).returning({ id: stocks.id });
        stockId = inserted.id;
    }

    // 2. Fetch Prices
    const history = await fetchHistory(s.symbol);
    console.log(`Found ${history.length} days.`);

    if (history.length > 0) {
        const dbPrices = history.map(p => ({
            stockId,
            ...p,
        }));
        allPrices.push(...dbPrices);
    }

    // To avoid overwhelming APIs we can sleep slightly, but Yahoo handles ~10 req/s fine.
    await new Promise(r => setTimeout(r, 100));
  }

  console.log(`Starting bulk insert of ${allPrices.length} prices...`);
  
  const chunkSize = 2000;
  for (let i = 0; i < allPrices.length; i += chunkSize) {
      const chunk = allPrices.slice(i, i + chunkSize);
      await db.insert(dailyPrices).values(chunk).onConflictDoNothing();
      process.stdout.write(`\rInserted up to ${Math.min(i + chunkSize, allPrices.length)}...`);
  }
  
  console.log('\n\n--- Seed Complete ---');
  process.exit(0);
}

main().catch(console.error);
