import type { StockWithData } from './data/seed-data';

export interface PortfolioHolding {
  symbol: string;
  nameAr: string;
  quantity: number;
  avgPrice: number;
  currentPrice: number;
  marketValue: number;
  costBasis: number;
  unrealizedPL: number;
  unrealizedPLPercent: number;
}

export interface PortfolioSummary {
  totalMarketValue: number;
  totalCostBasis: number;
  totalUnrealizedPL: number;
  totalUnrealizedPLPercent: number;
  holdings: PortfolioHolding[];
}

/**
 * حساب حالة المحفظة بناءً على الصفقات والأسعار الحالية
 */
export function calculatePortfolioStatus(
  transactions: any[], 
  livePrices: Record<string, { price: number }>
): PortfolioSummary {
  const stockMap = new Map<string, { 
    symbol: string, 
    nameAr: string, 
    totalBuyQty: number, 
    totalBuyCost: number,
    totalSellQty: number,
    totalSellValue: number
  }>();

  // 1. تجميع الصفقات حسب كل سهم
  transactions.forEach(({ transaction, stock }) => {
    const symbol = stock.symbol;
    if (!stockMap.has(symbol)) {
      stockMap.set(symbol, { 
        symbol, 
        nameAr: stock.nameAr, 
        totalBuyQty: 0, 
        totalBuyCost: 0, 
        totalSellQty: 0, 
        totalSellValue: 0 
      });
    }

    const entry = stockMap.get(symbol)!;
    const qty = parseFloat(transaction.quantity);
    const price = parseFloat(transaction.price);
    const fees = parseFloat(transaction.fees || '0');

    if (transaction.type === 'BUY') {
      entry.totalBuyQty += qty;
      entry.totalBuyCost += (qty * price) + fees;
    } else {
      entry.totalSellQty += qty;
      entry.totalSellValue += (qty * price) - fees;
    }
  });

  // 2. حساب تفاصيل كل ملكية (Holding)
  const holdings: PortfolioHolding[] = [];
  let totalMarketValue = 0;
  let totalCostBasis = 0;

  stockMap.forEach(data => {
    const currentQty = data.totalBuyQty - data.totalSellQty;
    if (currentQty <= 0) return; // تم تصفية المركز بالكامل

    const avgPrice = data.totalBuyCost / data.totalBuyQty;
    const currentPrice = livePrices[data.symbol]?.price || avgPrice; // استخدام متوسط التكلفة كبديل إذا لم يتوفر سعر مباشر
    
    const marketValue = currentQty * currentPrice;
    const costBasis = currentQty * avgPrice;
    const unrealizedPL = marketValue - costBasis;
    const unrealizedPLPercent = (unrealizedPL / costBasis) * 100;

    holdings.push({
      symbol: data.symbol,
      nameAr: data.nameAr,
      quantity: currentQty,
      avgPrice,
      currentPrice,
      marketValue,
      costBasis,
      unrealizedPL,
      unrealizedPLPercent
    });

    totalMarketValue += marketValue;
    totalCostBasis += costBasis;
  });

  const totalUnrealizedPL = totalMarketValue - totalCostBasis;
  const totalUnrealizedPLPercent = totalCostBasis > 0 ? (totalUnrealizedPL / totalCostBasis) * 100 : 0;

  return {
    totalMarketValue,
    totalCostBasis,
    totalUnrealizedPL,
    totalUnrealizedPLPercent,
    holdings: holdings.sort((a, b) => b.marketValue - a.marketValue)
  };
}
