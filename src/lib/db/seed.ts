import 'dotenv/config';
import { db } from './index';
import { sectors, stocks, dailyPrices } from './schema';
import { SECTORS, STOCKS, generateAllStockData } from '../data/seed-data';

async function main() {
  console.log('🔄 جاري بدء إدخال البيانات إلى قاعدة البيانات...');

  try {
    // 1. إدخال القطاعات
    console.log('📥 إدخال القطاعات...');
    for (const sector of SECTORS) {
      await db.insert(sectors).values({
        id: sector.id,
        nameAr: sector.nameAr,
        nameEn: sector.nameEn,
        code: sector.code,
      }).onConflictDoNothing();
    }
    console.log('✅ اكتمل إدخال القطاعات');

    // 2. إدخال الشركات
    console.log('📥 إدخال الشركات...');
    for (const stock of STOCKS) {
      await db.insert(stocks).values({
        id: stock.id,
        symbol: stock.symbol,
        ticker: stock.ticker,
        nameAr: stock.nameAr,
        nameEn: stock.nameEn,
        sectorId: stock.sectorId,
        isin: stock.isin,
      }).onConflictDoNothing();
    }
    console.log('✅ اكتمل إدخال الشركات');

    // 3. توليد وإدخال البيانات اليومية
    console.log('📥 جاري توليد وإدخال البيانات اليومية (OHLCV)... الرجاء الانتظار');
    const allStockData = generateAllStockData(365); // بيانات سنة كاملة
    
    for (const stockData of allStockData) {
      console.log(`- إدخال بيانات السهم: ${stockData.ticker} (${stockData.symbol})`);
      
      const priceRecords = stockData.dailyPrices.map(dp => ({
        stockId: stockData.id,
        date: dp.date,
        open: dp.open.toString(),
        high: dp.high.toString(),
        low: dp.low.toString(),
        close: dp.close.toString(),
        previousClose: dp.previousClose.toString(),
        volume: dp.volume.toString(),
        value: dp.value.toString(),
        tradesCount: dp.tradesCount,
        changeAmount: dp.changeAmount.toString(),
        changePercent: dp.changePercent.toString(),
      }));

      // تقسيم البيانات إلى دفعات (Batches) لتجنب الإغراق (Payload too large)
      const batchSize = 100;
      for (let i = 0; i < priceRecords.length; i += batchSize) {
        const batch = priceRecords.slice(i, i + batchSize);
        await db.insert(dailyPrices).values(batch).onConflictDoNothing();
      }
    }
    console.log('✅ اكتمل إدخال البيانات اليومية للأسهم بنجاح!');

  } catch (error) {
    console.error('❌ حدث خطأ أثناء إدخال البيانات:', error);
  } finally {
    console.log('🎉 انتهت العملية!');
    process.exit(0);
  }
}

main();
