import 'dotenv/config';
import { db } from './index';
import { dailyPrices, stocks, sectors } from './schema';
import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance();
import { SECTORS, STOCKS } from '../data/seed-data';
import { sql } from 'drizzle-orm';

async function main() {
  console.log('🔄 جاري بدء تحميل بيانات حقيقية من السوق السعودي (منصة Yahoo Finance)...');

  try {
    // 1. إدخال القطاعات والأسهم إن لم تكن موجودة
    console.log('📥 إدخال القطاعات...');
    for (const sector of SECTORS) {
      await db.insert(sectors).values({
        id: sector.id,
        nameAr: sector.nameAr,
        nameEn: sector.nameEn,
        code: sector.code,
      }).onConflictDoNothing();
    }
    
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

    // تنظيف البيانات القديمة حتى يتم الاعتماد كلياً على البيانات الحقيقية
    console.log('🧹 مسح البيانات الوهمية القديمة إن وجدت...');
    await db.delete(dailyPrices);

    // 2. تحميل البيانات لكل سهم
    console.log('📥 سحب أحدث البيانات التاريخية (عام كامل) لكل سهم...');
    const period1 = new Date();
    period1.setFullYear(period1.getFullYear() - 1); // قبل سنة
    const period2 = new Date(); // اليوم

    for (const stock of STOCKS) {
      console.log(`- جاري تحميل بيانات السهم: ${stock.nameAr} (${stock.symbol}) ...`);
      const yfSymbol = `${stock.symbol}.SR`;

      try {
        const queryOptions = { period1: period1, period2: period2, interval: '1d' as const };
        const results = await yahooFinance.historical(yfSymbol, queryOptions);
        
        if (!results || results.length === 0) {
          console.warn(`⚠️ لم يتم العثور على بيانات حقيقية للسهم: ${stock.symbol}`);
          continue;
        }

        const priceRecords = [];
        for (let i = 0; i < results.length; i++) {
          const bar = results[i];
          const previousClose = i > 0 ? results[i - 1].close : bar.open; // الافتراضي هو نفس سعر الفتح لو كان اليوم الأول
          const changeAmount = bar.close - previousClose;
          const changePercent = previousClose ? (changeAmount / previousClose) * 100 : 0;
          const value = bar.volume * bar.close; // قيمة تقريبية

          priceRecords.push({
             stockId: stock.id,
             date: bar.date.toISOString().split('T')[0],
             open: bar.open.toString(),
             high: bar.high.toString(),
             low: bar.low.toString(),
             close: bar.close.toString(),
             previousClose: previousClose.toString(),
             volume: bar.volume.toString(),
             value: value.toString(),
             tradesCount: 0,
             changeAmount: changeAmount.toString(),
             changePercent: changePercent.toString(),
          });
        }

        // تقسيم البيانات إلى دفعات (Batches)
        const batchSize = 100;
        for (let i = 0; i < priceRecords.length; i += batchSize) {
          const batch = priceRecords.slice(i, i + batchSize);
          await db.insert(dailyPrices).values(batch).onConflictDoNothing();
        }
        
      } catch (err: any) {
        console.error(`❌ حدث خطأ أثناء تحميل بيانات ${stock.symbol}:`, err.message);
      }
    }

    // 3. تحميل بيانات مؤشر تاسي (TASI)
    console.log('📥 جاري تحميل بيانات مؤشر السوق الرئيسي (TASI) ...');
    try {
       // إدخال قطاع مؤشرات (وهمي)
       await db.insert(sectors).values({
         id: 99,
         nameAr: 'مؤشرات السوق',
         nameEn: 'Market Indices',
         code: 'INDX',
       }).onConflictDoNothing();

       // إدخال تاسي كسهم
       await db.insert(stocks).values({
         id: 9999,
         symbol: '^TASI.SR',
         ticker: 'TASI',
         nameAr: 'مؤشر تاسي',
         nameEn: 'TASI Index',
         sectorId: 99,
         isin: 'TASI',
       }).onConflictDoNothing();

       const tasiResults = await yahooFinance.historical('^TASI.SR', { period1, period2, interval: '1d' });
       if (tasiResults && tasiResults.length > 0) {
          const tasiPriceRecords = [];
          for (let i = 0; i < tasiResults.length; i++) {
            const bar = tasiResults[i];
            const previousClose = i > 0 ? tasiResults[i - 1].close : bar.open; 
            const changeAmount = bar.close - previousClose;
            const changePercent = previousClose ? (changeAmount / previousClose) * 100 : 0;
            const value = bar.volume * bar.close; // Approximate

            tasiPriceRecords.push({
               stockId: 9999,
               date: bar.date.toISOString().split('T')[0],
               open: bar.open.toString(),
               high: bar.high.toString(),
               low: bar.low.toString(),
               close: bar.close.toString(),
               previousClose: previousClose.toString(),
               volume: bar.volume.toString(),
               value: value.toString(),
               tradesCount: 0,
               changeAmount: changeAmount.toString(),
               changePercent: changePercent.toString(),
            });
          }

          const batchSize = 100;
          for (let i = 0; i < tasiPriceRecords.length; i += batchSize) {
            const batch = tasiPriceRecords.slice(i, i + batchSize);
            await db.insert(dailyPrices).values(batch).onConflictDoNothing();
          }
          console.log('✅ تم تحميل بيانات TASI بنجاح!');
       }
    } catch (err: any) {
      console.error('❌ حدث خطأ أثناء تحميل بيانات TASI:', err.message);
    }

    console.log('✅ اكتمل إدخال البيانات الحقيقية من السوق (حسب الإغلاق الأخير) بنجاح!');

  } catch (error) {
    console.error('❌ حدث خطأ أثناء إدخال البيانات:', error);
  } finally {
    console.log('🎉 انتهت العملية!');
    process.exit(0);
  }
}

main();
