import 'dotenv/config';
import { db } from './index';
import { stocks, ownerRecords, bonds } from './schema';
import { eq, inArray } from 'drizzle-orm';

async function main() {
  console.log('🔄 جاري تحديث بيانات التوافق الشرعي وكبار الملاك والسندات...');

  try {
    // 1. تحديث التوافق الشرعي لبعض الشركات الرئيسية
    const complianceUpdates = [
      { symbol: '2222', status: 'compliant' }, // أرامكو
      { symbol: '1120', status: 'compliant' }, // الراجحي
      { symbol: '1150', status: 'mixed' },     // الإنماء
      { symbol: '1180', status: 'mixed' },     // الأهلي
      { symbol: '2010', status: 'mixed' },     // سابك
      { symbol: '7010', status: 'compliant' }, // stc
      { symbol: '4017', status: 'compliant' }, // د.سليمان الحبيب
      { symbol: '7202', status: 'compliant' }, // سلوشنز
    ];

    for (const item of complianceUpdates) {
      await db.update(stocks)
        .set({ complianceStatus: item.status })
        .where(eq(stocks.symbol, item.symbol));
    }
    console.log('✅ تم تحديث التوافق الشرعي لـ 8 شركات.');

    // 2. إدخال بيانات كبار الملاك
    console.log('📥 إدخال بيانات كبار الملاك...');
    await db.delete(ownerRecords);

    const holders = [
      {
        symbol: '1120',
        records: [
          { ownerNameAr: 'المؤسسة العامة للتأمينات الاجتماعية', percentage: '10.20', change: '-0.01', date: '2025-04-23' },
          { ownerNameAr: 'صندوق الاستثمارات العامة', percentage: '5.00', change: '0.00', date: '2025-04-22' }
        ]
      },
      {
        symbol: '2222',
        records: [
          { ownerNameAr: 'حكومة المملكة العربية السعودية', percentage: '82.18', change: '0.00', date: '2025-04-23' },
          { ownerNameAr: 'صندوق الاستثمارات العامة', percentage: '16.00', change: '0.00', date: '2025-04-23' }
        ]
      },
      {
        symbol: '7010',
        records: [
          { ownerNameAr: 'صندوق الاستثمارات العامة', percentage: '64.00', change: '0.00', date: '2025-04-23' }
        ]
      }
    ];

    for (const h of holders) {
      const stock = await db.query.stocks.findFirst({ where: eq(stocks.symbol, h.symbol) });
      if (stock) {
        for (const rec of h.records) {
          await db.insert(ownerRecords).values({
            stockId: stock.id,
            ...rec
          });
        }
      }
    }

    // 3. إدخال بيانات السندات والصكوك
    console.log('📥 إدخال بيانات السندات والصكوك...');
    await db.delete(bonds);

    const bondEntries = [
      {
        symbol: '1120',
        bonds: [
          { symbol: 'ALRJF6371491', name: 'Al Rajhi Bank Sukuk 2027', type: 'Sukuk', yield: '5.24', price: '98.50', coupon: '5.50', maturityDate: '2027-11-20', outstandingAmount: '750M USD', faceValue: '1,000 USD', ratingSP: 'A-', ratingFitch: 'A', currency: 'USD' },
          { symbol: 'ALRJH-Tier1', name: 'Al Rajhi Tier 1 Perpetual Sukuk', type: 'Sukuk', yield: '6.12', price: '101.20', coupon: '6.35', maturityDate: 'PERP', outstandingAmount: '1.2B SAR', faceValue: '1,000 SAR', ratingSP: 'BBB+', ratingFitch: 'A-', currency: 'SAR' }
        ]
      },
      {
        symbol: '2222',
        bonds: [
          { symbol: 'ARAMCO-2029', name: 'Aramco Sukuk 2029', type: 'Sukuk', yield: '4.85', price: '99.10', coupon: '4.75', maturityDate: '2029-06-15', outstandingAmount: '3.0B USD', faceValue: '1,000 USD', ratingSP: 'A', ratingFitch: 'A+', currency: 'USD' },
          { symbol: 'ARAMCO-2049', name: 'Aramco 2049 Senior Notes', type: 'Bond', yield: '5.42', price: '94.30', coupon: '5.20', maturityDate: '2049-04-16', outstandingAmount: '2.0B USD', faceValue: '1,000 USD', ratingSP: 'A', ratingFitch: 'A+', currency: 'USD' }
        ]
      },
      {
        symbol: '2010',
        bonds: [
          { symbol: 'SABIC-2028', name: 'SABIC Sukuk 2028', type: 'Sukuk', yield: '5.10', price: '97.80', coupon: '5.00', maturityDate: '2028-10-10', outstandingAmount: '1.5B USD', faceValue: '1,000 USD', ratingSP: 'A-', ratingFitch: 'A', currency: 'USD' }
        ]
      }
    ];

    for (const entry of bondEntries) {
      const stock = await db.query.stocks.findFirst({ where: eq(stocks.symbol, entry.symbol) });
      if (stock) {
        for (const b of entry.bonds) {
          await db.insert(bonds).values({
            stockId: stock.id,
            ...b
          });
        }
      }
    }
    console.log('✅ تم إكمال التحديث بنجاح.');

  } catch (error) {
    console.error('❌ حدث خطأ أثناء التحديث:', error);
  } finally {
    process.exit(0);
  }
}

main();
