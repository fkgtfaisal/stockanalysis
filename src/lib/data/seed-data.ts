/**
 * سكربت توليد بيانات وهمية واقعية للأسهم السعودية
 * يستخدم مولد أرقام عشوائية ثابت (Seeded PRNG) لتجنب مشاكل Hydration
 */

// ===== مولد أرقام ثابت (Mulberry32) =====
function createSeededRandom(seed: number) {
  let state = seed;
  return function() {
    state |= 0;
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ===== القطاعات الحقيقية (الـ 21 قطاعاً الرسمية في تاسي) =====
export const SECTORS = [
  { id: 1, nameAr: 'الطاقة', nameEn: 'Energy', code: 'ENERGY' },
  { id: 2, nameAr: 'المواد الأساسية', nameEn: 'Materials', code: 'MATERIALS' },
  { id: 3, nameAr: 'السلع الرأسمالية', nameEn: 'Capital Goods', code: 'CAPITALGOODS' },
  { id: 4, nameAr: 'الخدمات التجارية والمهنية', nameEn: 'Commercial & Professional Services', code: 'COMMERCIAL' },
  { id: 5, nameAr: 'النقل', nameEn: 'Transportation', code: 'TRANSPORTATION' },
  { id: 6, nameAr: 'السلع طويلة الأجل', nameEn: 'Consumer Durables & Apparel', code: 'DURABLES' },
  { id: 7, nameAr: 'الخدمات الاستهلاكية', nameEn: 'Consumer Services', code: 'CONSUMERSERVICES' },
  { id: 8, nameAr: 'الإعلام والترفيه', nameEn: 'Media and Entertainment', code: 'MEDIA' },
  { id: 9, nameAr: 'تجزئة السلع الاستهلاكية', nameEn: 'Retailing', code: 'RETAILING' },
  { id: 10, nameAr: 'تجزئة الأغذية', nameEn: 'Consumer Staples Distribution & Retail', code: 'FOODRETAILING' },
  { id: 11, nameAr: 'إنتاج الأغذية', nameEn: 'Food & Beverages', code: 'FOODBEV' },
  { id: 12, nameAr: 'الرعاية الصحية', nameEn: 'Health Care Equipment & Services', code: 'HEALTHCARE' },
  { id: 13, nameAr: 'الأدوية', nameEn: 'Pharma, Biotech & Life Science', code: 'PHARMA' },
  { id: 14, nameAr: 'البنوك', nameEn: 'Banks', code: 'BANKS' },
  { id: 15, nameAr: 'الاستثمار والتمويل', nameEn: 'Financial Services', code: 'FINANCIAL' },
  { id: 16, nameAr: 'التأمين', nameEn: 'Insurance', code: 'INSURANCE' },
  { id: 17, nameAr: 'الاتصالات', nameEn: 'Telecommunication Services', code: 'TELECOM' },
  { id: 18, nameAr: 'المرافق العامة', nameEn: 'Utilities', code: 'UTILITIES' },
  { id: 19, nameAr: 'الصناديق العقارية المتداولة', nameEn: 'REITS', code: 'REITS' },
  { id: 20, nameAr: 'إدارة وتطوير العقارات', nameEn: 'Real Estate Management & Development', code: 'REALESTATE' },
  { id: 21, nameAr: 'التطبيقات وخدمات التقنية', nameEn: 'Software & Services', code: 'SOFTWARE' },
];

interface FundamentalData {
  marketCap: number; // in Billions SAR
  peRatio: number;
  dividendYield: number; // in Percentage
  eps: number;
  beta: number;
}

// ===== الأسهم الحقيقية المحدثة =====
export const STOCKS = [
  // 1. الطاقة
  { id: 1, symbol: '2222', ticker: 'ARAMCO', nameAr: 'أرامكو السعودية', nameEn: 'Saudi Aramco', sectorId: 1, isin: 'SA14TG012N13', basePrice: 27.30, volatility: 0.012, fundamentals: { marketCap: 7850.5, peRatio: 16.4, dividendYield: 4.2, eps: 1.74, beta: 0.65 } },
  { id: 2, symbol: '2081', ticker: 'LUBEREF', nameAr: 'لوبريف', nameEn: 'Luberef', sectorId: 1, isin: 'SA15LHSG0I12', basePrice: 138.40, volatility: 0.018, fundamentals: { marketCap: 23.4, peRatio: 14.2, dividendYield: 5.8, eps: 9.75, beta: 0.85 } },

  // 14. البنوك
  { id: 3, symbol: '1120', ticker: 'ALRAJHI', nameAr: 'مصرف الراجحي', nameEn: 'Al Rajhi Bank', sectorId: 14, isin: 'SA0007879113', basePrice: 108.30, volatility: 0.018, fundamentals: { marketCap: 380.2, peRatio: 22.1, dividendYield: 2.8, eps: 4.30, beta: 1.15 } },
  { id: 4, symbol: '1180', ticker: 'ALINMA', nameAr: 'مصرف الإنماء', nameEn: 'Alinma Bank', sectorId: 14, isin: 'SA12C051UI19', basePrice: 29.10, volatility: 0.020, fundamentals: { marketCap: 56.4, peRatio: 14.2, dividendYield: 3.2, eps: 1.98, beta: 1.25 } },
  { id: 5, symbol: '1111', ticker: 'SNB', nameAr: 'البنك الأهلي السعودي', nameEn: 'SNB', sectorId: 14, isin: 'SA13G0509614', basePrice: 38.50, volatility: 0.017, fundamentals: { marketCap: 235.1, peRatio: 11.8, dividendYield: 3.5, eps: 3.25, beta: 1.05 } },

  // 2. المواد الأساسية
  { id: 6, symbol: '2010', ticker: 'SABIC', nameAr: 'سابك', nameEn: 'SABIC', sectorId: 2, isin: 'SA0007879089', basePrice: 75.80, volatility: 0.015, fundamentals: { marketCap: 227.4, peRatio: 18.2, dividendYield: 3.8, eps: 4.15, beta: 1.10 } },
  { id: 7, symbol: '1211', ticker: 'MAADEN', nameAr: 'معادن', nameEn: 'Maaden', sectorId: 2, isin: 'SA000A0HNH87', basePrice: 48.20, volatility: 0.022, fundamentals: { marketCap: 178.5, peRatio: 25.4, dividendYield: 0, eps: 1.90, beta: 1.35 } },

  // 17. الاتصالات
  { id: 8, symbol: '7010', ticker: 'STC', nameAr: 'stc', nameEn: 'stc', sectorId: 17, isin: 'SA0007879543', basePrice: 40.50, volatility: 0.014, fundamentals: { marketCap: 202.5, peRatio: 15.2, dividendYield: 4.0, eps: 2.65, beta: 0.82 } },
  { id: 9, symbol: '7030', ticker: 'ZAIN', nameAr: 'زين السعودية', nameEn: 'Zain KSA', sectorId: 17, isin: 'SA13DGG0T314', basePrice: 12.10, volatility: 0.025, fundamentals: { marketCap: 10.8, peRatio: 12.5, dividendYield: 4.2, eps: 0.98, beta: 1.45 } },

  // 11. إنتاج الأغذية
  { id: 10, symbol: '2280', ticker: 'ALMARAI', nameAr: 'المراعي', nameEn: 'Almarai', sectorId: 11, isin: 'SA000A0ET8S0', basePrice: 55.40, volatility: 0.012, fundamentals: { marketCap: 55.4, peRatio: 22.5, dividendYield: 2.1, eps: 2.45, beta: 0.60 } },
  { id: 11, symbol: '2050', ticker: 'SAVOLA', nameAr: 'صافولا', nameEn: 'Savola Group', sectorId: 11, isin: 'SA11AA0I0012', basePrice: 38.20, volatility: 0.018, fundamentals: { marketCap: 20.4, peRatio: 15.6, dividendYield: 2.5, eps: 2.45, beta: 0.95 } },

  // 12. الرعاية الصحية
  { id: 12, symbol: '4013', ticker: 'HMG', nameAr: 'د.سليمان الحبيب', nameEn: 'Al Habib', sectorId: 12, isin: 'SA1500010N14', basePrice: 282.40, volatility: 0.020, fundamentals: { marketCap: 98.8, peRatio: 48.2, dividendYield: 1.2, eps: 5.85, beta: 0.85 } },

  // 21. التطبيقات وخدمات التقنية
  { id: 13, symbol: '7202', ticker: 'SOLUTIONS', nameAr: 'سلوشنز', nameEn: 'Solutions', sectorId: 21, isin: 'SA15C051UK11', basePrice: 345.20, volatility: 0.022, fundamentals: { marketCap: 41.4, peRatio: 35.8, dividendYield: 1.5, eps: 9.65, beta: 1.15 } },
  { id: 14, symbol: '7204', ticker: 'ELM', nameAr: 'علم', nameEn: 'Elm', sectorId: 21, isin: 'SA15GG540G18', basePrice: 940.00, volatility: 0.025, fundamentals: { marketCap: 75.2, peRatio: 42.5, dividendYield: 1.0, eps: 22.12, beta: 1.20 } },

  // 16. التأمين
  { id: 15, symbol: '8010', ticker: 'TAWUNIYA', nameAr: 'التعاونية', nameEn: 'Tawuniya', sectorId: 16, isin: 'SA0007879105', basePrice: 145.20, volatility: 0.022, fundamentals: { marketCap: 21.8, peRatio: 28.5, dividendYield: 0, eps: 5.10, beta: 1.05 } },
  { id: 16, symbol: '8210', ticker: 'BUPA', nameAr: 'ببوبا العربية', nameEn: 'Bupa Arabia', sectorId: 16, isin: 'SA124053O710', basePrice: 210.40, volatility: 0.020, fundamentals: { marketCap: 31.6, peRatio: 24.2, dividendYield: 1.8, eps: 8.70, beta: 0.90 } },

  // 20. إدارة وتطوير العقارات
  { id: 17, symbol: '4300', ticker: 'DARALARKAN', nameAr: 'دار الأركان', nameEn: 'Dar Al Arkan', sectorId: 20, isin: 'SA11CH00I317', basePrice: 13.50, volatility: 0.028, fundamentals: { marketCap: 14.6, peRatio: 18.5, dividendYield: 0, eps: 0.73, beta: 1.55 } },
  { id: 18, symbol: '4250', ticker: 'JABALOMAR', nameAr: 'جبل عمر', nameEn: 'Jabal Omar', sectorId: 20, isin: 'SA1200540N14', basePrice: 28.15, volatility: 0.030, fundamentals: { marketCap: 32.4, peRatio: 0, dividendYield: 0, eps: -0.45, beta: 1.65 } },

  // 9. تجزئة السلع الاستهلاكية
  { id: 19, symbol: '4190', ticker: 'JARIR', nameAr: 'جرير', nameEn: 'Jarir', sectorId: 9, isin: 'SA000A0ET8S0', basePrice: 14.20, volatility: 0.015, fundamentals: { marketCap: 17.0, peRatio: 17.5, dividendYield: 5.2, eps: 0.81, beta: 0.75 } },

  // 18. المرافق العامة
  { id: 20, symbol: '2082', ticker: 'ACWAPOWER', nameAr: 'أكوا باور', nameEn: 'ACWA Power', sectorId: 18, isin: 'SA15C0S10N15', basePrice: 420.00, volatility: 0.035, fundamentals: { marketCap: 307.1, peRatio: 110.5, dividendYield: 0.1, eps: 3.80, beta: 1.40 } },

  // 19. الصناديق العقارية المتداولة (REITs)
  { id: 21, symbol: '4330', ticker: 'RAJHIREIT', nameAr: 'الراجحي ريت', nameEn: 'Al Rajhi REIT', sectorId: 19, isin: 'SA14G0523I14', basePrice: 8.80, volatility: 0.012, fundamentals: { marketCap: 2.4, peRatio: 12.5, dividendYield: 6.2, eps: 0.70, beta: 0.45 } },
  { id: 22, symbol: '4332', ticker: 'JADWAREIT', nameAr: 'جدوى ريت السعودية', nameEn: 'Jadwa REIT Saudi', sectorId: 19, isin: 'SA1480521UI8', basePrice: 12.20, volatility: 0.015, fundamentals: { marketCap: 1.8, peRatio: 14.8, dividendYield: 5.8, eps: 0.82, beta: 0.50 } },
  { id: 23, symbol: '4335', ticker: 'MUSHARKAREIT', nameAr: 'مشاركة ريت', nameEn: 'Musharaka REIT', sectorId: 19, isin: 'SA1490522I10', basePrice: 6.15, volatility: 0.018, fundamentals: { marketCap: 0.5, peRatio: 11.2, dividendYield: 7.1, eps: 0.55, beta: 0.55 } },
];


// ===== مؤشر تاسي =====
export const TASI_INDEX = {
  symbol: 'TASI',
  ticker: 'TASI',
  nameAr: 'مؤشر تاسي',
  nameEn: 'TASI Index',
  basePrice: 11327,
  volatility: 0.008,
};

// ===== دالة توليد بيانات يومية واقعية (بذرة ثابتة) =====
function generateDailyData(basePrice: number, volatility: number, days: number, seed: number): DailyPrice[] {
  const random = createSeededRandom(seed);
  const data: DailyPrice[] = [];
  let currentPrice = basePrice;
  // نستخدم تاريخ ثابت بدلاً من التاريخ الحالي
  const startDate = new Date('2025-04-01');
  startDate.setDate(startDate.getDate() - days);

  for (let i = 0; i < days; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);

    // نتخطى الجمعة والسبت (عطلة السوق السعودي)
    const dayOfWeek = currentDate.getDay();
    if (dayOfWeek === 5 || dayOfWeek === 6) continue;

    const previousClose = currentPrice;

    // تغير عشوائي واقعي مع اتجاه خفيف
    const trend = Math.sin(i / 30) * 0.002;
    const randomChange = (random() - 0.5) * 2 * volatility + trend;
    currentPrice = currentPrice * (1 + randomChange);

    // حساب OHLC واقعي
    const intraVolatility = volatility * 0.7;
    const open = previousClose * (1 + (random() - 0.5) * volatility * 0.3);
    const high = Math.max(open, currentPrice) * (1 + random() * intraVolatility);
    const low = Math.min(open, currentPrice) * (1 - random() * intraVolatility);
    const close = currentPrice;

    // حجم تداول عشوائي
    const baseVolume = basePrice > 50 ? 5000000 : 15000000;
    const volume = Math.floor(baseVolume * (0.5 + random() * 1.5));
    const value = volume * close;
    const tradesCount = Math.floor(volume / (50 + random() * 200));

    const changeAmount = close - previousClose;
    const changePercent = (changeAmount / previousClose) * 100;

    data.push({
      date: currentDate.toISOString().split('T')[0],
      open: round(open),
      high: round(high),
      low: round(low),
      close: round(close),
      previousClose: round(previousClose),
      volume,
      value: round(value),
      tradesCount,
      changeAmount: round(changeAmount),
      changePercent: round(changePercent),
    });
  }

  return data;
}

function round(num: number, decimals = 2): number {
  return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

// ===== التصدير =====
export interface DailyPrice {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  previousClose: number;
  volume: number;
  value: number;
  tradesCount: number;
  changeAmount: number;
  changePercent: number;
}

export interface StockWithData {
  id: number;
  symbol: string;
  ticker: string;
  nameAr: string;
  nameEn: string;
  sectorId: number;
  isin: string;
  sector: { nameAr: string; nameEn: string; code: string };
  dailyPrices: DailyPrice[];
  latestPrice: DailyPrice | null;
  complianceStatus?: 'compliant' | 'mixed' | 'non_compliant' | null;
  fundamentals?: FundamentalData;
}

// ===== كاش داخلي لمنع إعادة التوليد =====
let _cachedStocks: StockWithData[] | null = null;
let _cachedTASI: DailyPrice[] | null = null;

/**
 * يولد بيانات وهمية كاملة لمدة سنة لجميع الأسهم
 */
export function generateAllStockData(days = 365): StockWithData[] {
  if (_cachedStocks) return _cachedStocks;
  
  _cachedStocks = STOCKS.map((stock, index) => {
    const dailyPrices = generateDailyData(stock.basePrice, stock.volatility, days, 42000 + index * 1000);
    const sector = SECTORS.find(s => s.id === stock.sectorId)!;
    return {
      id: stock.id,
      symbol: stock.symbol,
      ticker: stock.ticker,
      nameAr: stock.nameAr,
      nameEn: stock.nameEn,
      sectorId: stock.sectorId,
      isin: stock.isin || '',
      sector: { nameAr: sector.nameAr, nameEn: sector.nameEn, code: sector.code || '' },
      dailyPrices,
      latestPrice: dailyPrices[dailyPrices.length - 1] || null,
      fundamentals: stock.fundamentals,
    };
  });
  return _cachedStocks;
}

/**
 * يولد بيانات مؤشر تاسي
 */
export function generateTASIData(days = 365): DailyPrice[] {
  if (_cachedTASI) return _cachedTASI;
  _cachedTASI = generateDailyData(TASI_INDEX.basePrice, TASI_INDEX.volatility, days, 99999);
  return _cachedTASI;
}
