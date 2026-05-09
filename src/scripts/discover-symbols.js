const https = require('https');

async function checkSymbol(symbol) {
  return new Promise((resolve) => {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}.SR?interval=1d&range=1d`;
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.chart && json.chart.result && json.chart.result[0]) {
            const meta = json.chart.result[0].meta;
            const quotes = json.chart.result[0].indicators.quote[0];
            // Must have some valid data
            if (quotes && quotes.close && quotes.close.length > 0) {
                resolve({ valid: true, symbol, name: meta.shortName || meta.symbol });
                return;
            }
          }
        } catch (e) {}
        resolve({ valid: false, symbol });
      });
    }).on('error', () => resolve({ valid: false, symbol }));
  });
}

async function discover() {
  console.log('Discovering active Saudi symbols...');
  const activeSymbols = [];
  const batchSize = 100;
  
  for (let start = 1000; start <= 9000; start += batchSize) {
    const promises = [];
    for (let i = 0; i < batchSize; i++) {
        promises.push(checkSymbol(start + i));
    }
    const results = await Promise.all(promises);
    for (const r of results) {
        if (r.valid) activeSymbols.push({ symbol: r.symbol, name: r.name });
    }
    process.stdout.write(`\rChecked up to ${start + batchSize - 1}. Found ${activeSymbols.length} symbols...`);
  }
  
  console.log('\n\n--- Done ---');
  console.log(`Found ${activeSymbols.length} active symbols!`);
  const fs = require('fs');
  fs.writeFileSync('saudi-symbols.json', JSON.stringify(activeSymbols, null, 2));
}

discover();
