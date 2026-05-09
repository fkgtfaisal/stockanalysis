import { db } from './index';
import { stocks, dailyPrices, sectors, portfolioTransactions, alerts, ownerRecords, bonds } from './schema';
import { eq, desc, and, asc } from 'drizzle-orm';
import type { StockWithData, DailyPrice } from '../data/seed-data';

export async function getAllStockDataDB(days = 365): Promise<StockWithData[]> {
  const allStocksRecords = await db.select({
    stock: stocks,
    sector: sectors,
  })
  .from(stocks)
  .leftJoin(sectors, eq(stocks.sectorId, sectors.id))
  .orderBy(stocks.symbol);

  const allPricesRecords = await db.select().from(dailyPrices).orderBy(desc(dailyPrices.date));

  const pricesByStockId = new Map<number, DailyPrice[]>();
  
  for (const pr of allPricesRecords) {
    if (!pricesByStockId.has(pr.stockId)) {
      pricesByStockId.set(pr.stockId, []);
    }
    pricesByStockId.get(pr.stockId)!.push({
      date: pr.date,
      open: parseFloat(pr.open),
      high: parseFloat(pr.high),
      low: parseFloat(pr.low),
      close: parseFloat(pr.close),
      previousClose: pr.previousClose ? parseFloat(pr.previousClose) : 0,
      volume: parseFloat(pr.volume),
      value: pr.value ? parseFloat(pr.value) : 0,
      tradesCount: pr.tradesCount || 0,
      changeAmount: pr.changeAmount ? parseFloat(pr.changeAmount) : 0,
      changePercent: pr.changePercent ? parseFloat(pr.changePercent) : 0,
    });
  }

  const { STOCKS } = await import('../data/seed-data');

  const result: StockWithData[] = allStocksRecords.map((record) => {
    // Reverse the prices so they are in chronological order (oldest to newest)
    // because we fetched them in desc order.
    const fullPrices = (pricesByStockId.get(record.stock.id) || []).slice(0, days).reverse();
    const staticStock = STOCKS.find(s => s.symbol === record.stock.symbol);

    return {
      id: record.stock.id,
      symbol: record.stock.symbol,
      ticker: record.stock.ticker,
      nameAr: record.stock.nameAr,
      nameEn: record.stock.nameEn,
      sectorId: record.stock.sectorId!,
      isin: record.stock.isin || '',
      sector: {
        nameAr: record.sector?.nameAr || 'عام',
        nameEn: record.sector?.nameEn || 'General',
        code: record.sector?.code || 'GENERIC',
      },
      dailyPrices: fullPrices,
      latestPrice: fullPrices[fullPrices.length - 1] || null,
      complianceStatus: record.stock.complianceStatus as 'compliant' | 'mixed' | 'non_compliant' | null,
      fundamentals: staticStock?.fundamentals,
    };
  });

  return result;
}

export async function getTASIDataDB(days = 365): Promise<DailyPrice[]> {
  const tasiRecords = await db.select().from(dailyPrices)
    .where(eq(dailyPrices.stockId, 9999))
    .orderBy(desc(dailyPrices.date))
    .limit(days);

  if (tasiRecords.length === 0) {
    // Fallback if not seeded
    const { generateTASIData } = await import('../data/seed-data');
    return generateTASIData(days);
  }

  const result = tasiRecords.map(pr => ({
    date: pr.date,
    open: parseFloat(pr.open),
    high: parseFloat(pr.high),
    low: parseFloat(pr.low),
    close: parseFloat(pr.close),
    previousClose: pr.previousClose ? parseFloat(pr.previousClose) : 0,
    volume: parseFloat(pr.volume),
    value: pr.value ? parseFloat(pr.value) : 0,
    tradesCount: pr.tradesCount || 0,
    changeAmount: pr.changeAmount ? parseFloat(pr.changeAmount) : 0,
    changePercent: pr.changePercent ? parseFloat(pr.changePercent) : 0,
  }));

  // Reverse to make it oldest to newest
  return result.reverse();
}

export async function upsertTodayPrice(symbol: string, price: number, change: number, changePercent: number) {
  // الحماية من القيم غير الصالحة
  if (isNaN(price) || price === null || price === undefined) return;

  const today = new Date().toISOString().split('T')[0];
  
  // 1. إيجاد السهم
  const stockRecord = await db.query.stocks.findFirst({
    where: eq(stocks.symbol, symbol)
  });

  if (!stockRecord) return;

  // 2. محاولة جلب سجل اليوم
  const existingToday = await db.query.dailyPrices.findFirst({
    where: (dp, { and, eq }) => and(eq(dp.stockId, stockRecord.id), eq(dp.date, today))
  });

  if (existingToday) {
    // تحديث السجل الحالي
    const currentHigh = parseFloat(existingToday.high) || price;
    const currentLow = parseFloat(existingToday.low) || price;

    await db.update(dailyPrices)
      .set({
        close: price.toString(),
        high: Math.max(currentHigh, price).toString(),
        low: Math.min(currentLow, price).toString(),
        changeAmount: (change || 0).toString(),
        changePercent: (changePercent || 0).toString(),
      })
      .where(eq(dailyPrices.id, existingToday.id));
  } else {
    // إنشاء سجل جديد لليوم
    await db.insert(dailyPrices).values({
      stockId: stockRecord.id,
      date: today,
      open: price.toString(),
      high: price.toString(),
      low: price.toString(),
      close: price.toString(),
      previousClose: (price - (change || 0)).toString(),
      volume: '0',
      changeAmount: (change || 0).toString(),
      changePercent: (changePercent || 0).toString(),
    });
  }
}

// ===== عمليات المحفظة =====

export async function getPortfolioTransactions() {
  const transactions = await db.select({
    transaction: portfolioTransactions,
    stock: stocks,
  })
  .from(portfolioTransactions)
  .innerJoin(stocks, eq(portfolioTransactions.stockId, stocks.id))
  .orderBy(desc(portfolioTransactions.tradeDate));

  return transactions;
}

export async function addPortfolioTransaction(data: {
  stockId: number;
  type: 'BUY' | 'SELL';
  quantity: string;
  price: string;
  fees?: string;
  notes?: string;
  tradeDate?: Date;
}) {
  return db.insert(portfolioTransactions).values({
    stockId: data.stockId,
    type: data.type,
    quantity: data.quantity,
    price: data.price,
    fees: data.fees || '0',
    notes: data.notes,
    tradeDate: data.tradeDate || new Date(),
  }).returning();
}


export async function deletePortfolioTransaction(id: number) {
  return db.delete(portfolioTransactions).where(eq(portfolioTransactions.id, id));
}

// ===== التنبيهات السعرية =====

export async function getActiveAlerts() {
  return db.select({
    alert: alerts,
    stock: stocks,
  })
  .from(alerts)
  .innerJoin(stocks, eq(alerts.stockId, stocks.id))
  .where(eq(alerts.isActive, true))
  .orderBy(desc(alerts.createdAt));
}

export async function addAlert(data: { stockId: number; targetPrice: string; condition: 'ABOVE' | 'BELOW'; note?: string }) {
  return db.insert(alerts).values({
    stockId: data.stockId,
    targetPrice: data.targetPrice,
    condition: data.condition,
    note: data.note,
  }).returning();
}

export async function triggerAlert(id: number) {
  return db.update(alerts).set({
    isActive: false,
    isTriggered: true,
    triggeredAt: new Date(),
  }).where(eq(alerts.id, id));
}

export async function deleteAlert(id: number) {
  return db.delete(alerts).where(eq(alerts.id, id));
}
// ===== Market Screener Query =====

export async function getLatestTechnicalIndicatorsForAllStocks() {
  const { computeTechnicalSummary } = await import('../indicators/technical-engine');
  
  // 1. Fetch all stocks
  const allStocks = await db.select({
    id: stocks.id,
    symbol: stocks.symbol,
    nameAr: stocks.nameAr,
    sector: sectors.nameAr,
    complianceStatus: stocks.complianceStatus,
  }).from(stocks).innerJoin(sectors, eq(stocks.sectorId, sectors.id));

  // 2. Fetch prices for all stocks (last 250 days for calculation accuracy)
  // Optimization: In a real app, we'd pre-calculate this. For now, we do it in parallel.
  const allPrices = await db.select().from(dailyPrices).orderBy(desc(dailyPrices.date));

  const pricesByStockId = new Map<number, DailyPrice[]>();
  for (const pr of allPrices) {
    if (!pricesByStockId.has(pr.stockId)) {
      pricesByStockId.set(pr.stockId, []);
    }
    // Limit to 250 days for calculations
    if (pricesByStockId.get(pr.stockId)!.length < 252) {
      pricesByStockId.get(pr.stockId)!.push({
        date: pr.date,
        open: parseFloat(pr.open),
        high: parseFloat(pr.high),
        low: parseFloat(pr.low),
        close: parseFloat(pr.close),
        previousClose: pr.previousClose ? parseFloat(pr.previousClose) : 0,
        volume: parseFloat(pr.volume),
        value: pr.value ? parseFloat(pr.value) : 0,
        tradesCount: pr.tradesCount || 0,
        changeAmount: pr.changeAmount ? parseFloat(pr.changeAmount) : 0,
        changePercent: pr.changePercent ? parseFloat(pr.changePercent) : 0,
      });
    }
  }

  // 3. Compute summaries
  const results = allStocks.map(s => {
    const stockPrices = pricesByStockId.get(s.id) || [];
    // Prices need to be chronological (oldest to newest) for technical engine
    const chronologicalPrices = [...stockPrices].reverse();
    const summary = chronologicalPrices.length > 0 ? computeTechnicalSummary(chronologicalPrices) : null;
    const latest = stockPrices[0] || null;

    return {
      id: s.id,
      symbol: s.symbol,
      nameAr: s.nameAr,
      sector: s.sector,
      complianceStatus: s.complianceStatus as 'compliant' | 'mixed' | 'non_compliant' | null,
      price: latest?.close || 0,
      changePercent: latest?.changePercent || 0,
      summary: summary,
    };
  });

  return results;
}

// ===== كبار الملاك (Large Holders) =====

export async function getOwnerRecords(stockId: number) {
  return db.select().from(ownerRecords)
    .where(eq(ownerRecords.stockId, stockId))
    .orderBy(desc(ownerRecords.date), desc(ownerRecords.percentage));
}

export async function getBondRecords(stockId: number) {
  return db.select().from(bonds)
    .where(eq(bonds.stockId, stockId))
    .orderBy(asc(bonds.maturityDate));
}

export async function ensureStockExists(data: { symbol: string; nameAr: string; nameEn: string; sectorNameAr?: string }) {
  const sectorNameAr = data.sectorNameAr || 'قطاع عام';
  
  // 1. Find or create sector
  let sector = await db.query.sectors.findFirst({
    where: eq(sectors.nameAr, sectorNameAr)
  });
  
  if (!sector) {
    try {
      const newSector = await db.insert(sectors).values({
        nameAr: sectorNameAr,
        nameEn: 'General',
        code: `GENERIC_${data.symbol}` // Use symbol to ensure uniqueness if code is required
      }).returning();
      sector = newSector[0];
    } catch (e) {
      // If insertion fails (e.g., race condition), try finding it again
      sector = await db.query.sectors.findFirst({
        where: eq(sectors.nameAr, sectorNameAr)
      });
    }
  }
  
  if (!sector) {
    // Last resort: find any existing sector to assign
    sector = await db.query.sectors.findFirst();
  }

  if (!sector) {
    throw new Error('No sectors found in database. Please seed the database first.');
  }
  
  // 2. Find or create stock
  let stock = await db.query.stocks.findFirst({
    where: eq(stocks.symbol, data.symbol)
  });
  
  if (!stock) {
    const newStock = await db.insert(stocks).values({
      symbol: data.symbol,
      nameAr: data.nameAr,
      nameEn: data.nameEn,
      sectorId: sector.id,
      ticker: data.symbol,
      isin: ''
    }).returning();
    stock = newStock[0];
  }
  
  return stock;
}
