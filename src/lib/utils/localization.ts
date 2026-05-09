import { ALL_SAUDI_STOCKS } from '../data/market-list';

/**
 * Returns the Arabic name for a stock, prioritizing the master list
 * to override any English names in the database.
 */
export function getLocalizedStockName(symbol: string, dbNameAr: string): string {
  if (symbol === '^TASI' || symbol === 'TASI') return 'مؤشر تاسي';
  
  const marketStock = ALL_SAUDI_STOCKS.find(m => m.symbol === symbol);
  if (marketStock) return marketStock.nameAr;
  
  // If not in master list, return db name as fallback
  return dbNameAr;
}

/**
 * Returns the Arabic name for a sector.
 */
export function getLocalizedSectorName(nameAr: string): string {
  if (nameAr === 'General' || nameAr === 'عام' || !nameAr) return 'قطاع عام';
  return nameAr;
}
