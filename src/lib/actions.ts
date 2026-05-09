'use server';

import { getAllStockDataDB, getTASIDataDB, upsertTodayPrice } from './db/queries';
import { type StockWithData, type DailyPrice, STOCKS } from './data/seed-data';
import { revalidatePath } from 'next/cache';

export async function fetchAllStocksData(days = 365): Promise<StockWithData[]> {
  return getAllStockDataDB(days);
}

export async function fetchTASIData(days = 365): Promise<DailyPrice[]> {
  return getTASIDataDB(days);
}

export async function fetchLiveMarketData(manualSymbols?: string[]) {
  // استخدام الرموز من STOCKS إذا لم يتم تمرير رموز محددة
  const stocksToFetch = manualSymbols || STOCKS.map(s => `${s.symbol}.SR`);
  if (!manualSymbols && !stocksToFetch.includes('^TASI')) {
    stocksToFetch.push('^TASI');
  }

  const results: Record<string, { price: number; change: number; changePercent: number }> = {};

  try {
    // تقسيم الطلبات إلى مجموعات (Chunks) لتجنب حدود URL الطويلة جداً
    const chunkSize = 15;
    for (let i = 0; i < stocksToFetch.length; i += chunkSize) {
      const chunk = stocksToFetch.slice(i, i + chunkSize);
      const symbolsString = chunk.join(',');
      
      try {
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${chunk[0]}?symbols=${symbolsString}&interval=1d&range=1d`;
        // ملاحظة: ياهو فاينانس أحياناً يتطلب طلبات منفردة أو واجهة برمجية مختلفة للمجموعات، 
        // سنستخدم الطريقة الأكثر استقراراً وهي جلب البيانات الأساسية للرموز النشطة.
        
        const promises = chunk.map(async (s) => {
          try {
            const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${s}?interval=1d&range=1d`, { 
              headers: { 'User-Agent': 'Mozilla/5.0' }, 
              next: { revalidate: 60 } 
            });
            if (!res.ok) return null;
            const data = await res.json();
            if (!data.chart?.result?.[0]) return null;
            
            const meta = data.chart.result[0].meta;
            const cleanSym = s.replace('.SR', '').replace('^', '');
            
            const prevClose = meta.previousClose || meta.regularMarketPrice;
            const changePercent = prevClose ? ((meta.regularMarketPrice - prevClose) / prevClose) * 100 : 0;
            
            const priceData = { 
              price: meta.regularMarketPrice, 
              change: meta.regularMarketPrice - prevClose,
              changePercent: isNaN(changePercent) ? 0 : changePercent
            };

            await upsertTodayPrice(cleanSym, priceData.price, priceData.change, priceData.changePercent);

            return { sym: cleanSym, data: priceData };
          } catch (e) {
            return null;
          }
        });

        const dataArr = await Promise.all(promises);
        dataArr.forEach(d => {
          if (d) results[d.sym] = d.data;
        });
      } catch (e) {
        console.error('Chunk Fetch Error:', e);
      }
    }

    return results;
  } catch (err) {
    console.error('Market Sync Error:', err);
    return {};
  }
}

// ===== إجراءات المحفظة =====

export async function fetchPortfolioTransactions() {
  const { getPortfolioTransactions } = await import('./db/queries');
  return getPortfolioTransactions();
}

export async function addTransaction(data: any) {
  const { addPortfolioTransaction } = await import('./db/queries');
  const res = await addPortfolioTransaction(data);
  return res;
}

export async function removeTransaction(id: number) {
  const { deletePortfolioTransaction } = await import('./db/queries');
  return deletePortfolioTransaction(id);
}

// ===== إجراءات التنبيهات =====

export async function fetchActiveAlerts() {
  const { getActiveAlerts } = await import('./db/queries');
  return getActiveAlerts();
}

export async function createAlert(data: { stockId: number; targetPrice: string; condition: 'ABOVE' | 'BELOW'; note?: string }) {
  const { addAlert } = await import('./db/queries');
  return addAlert(data);
}

export async function setAlertTriggered(id: number) {
  const { triggerAlert } = await import('./db/queries');
  return triggerAlert(id);
}

export async function removeAlert(id: number) {
  const { deleteAlert } = await import('./db/queries');
  return deleteAlert(id);
}
export async function fetchScreenerData() {
  const { getLatestTechnicalIndicatorsForAllStocks } = await import('./db/queries');
  return getLatestTechnicalIndicatorsForAllStocks();
}

export async function fetchOwnerRecords(stockId: number) {
  const { getOwnerRecords } = await import('./db/queries');
  return getOwnerRecords(stockId);
}

export async function fetchBondRecords(stockId: number) {
  const { getBondRecords } = await import('./db/queries');
  return getBondRecords(stockId);
}

export async function addStockAndFetchData(data: { symbol: string; nameAr: string; nameEn: string }) {
  try {
    const { ensureStockExists } = await import('./db/queries');
    
    // 1. Ensure stock exists in DB
    const stock = await ensureStockExists(data);
    if (!stock) throw new Error("Failed to create stock record");
    
    // 2. Fetch live data immediately for this new symbol
    const symbolWithSuffix = data.symbol === '^TASI' ? '^TASI' : `${data.symbol}.SR`;
    await fetchLiveMarketData([symbolWithSuffix]);
    
    // 3. Force revalidation of all pages to show the new stock in the sidebar
    revalidatePath('/', 'layout');
    
    return { success: true, symbol: data.symbol };
  } catch (error: any) {
    console.error("Error in addStockAndFetchData:", error);
    return { success: false, error: error?.message || "Unknown error" };
  }
}
