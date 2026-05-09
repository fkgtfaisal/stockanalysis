import { pgTable, serial, varchar, text, integer, numeric, date, timestamp, boolean, index, uniqueIndex } from 'drizzle-orm/pg-core';

// ===== جدول القطاعات =====
export const sectors = pgTable('sectors', {
  id: serial('id').primaryKey(),
  nameAr: varchar('name_ar', { length: 255 }).notNull(),
  nameEn: varchar('name_en', { length: 255 }).notNull(),
  code: varchar('code', { length: 50 }).unique(),
});

// ===== جدول الشركات / الأسهم =====
export const stocks = pgTable('stocks', {
  id: serial('id').primaryKey(),
  symbol: varchar('symbol', { length: 20 }).notNull().unique(),    // e.g. "1120"
  ticker: varchar('ticker', { length: 20 }).notNull(),              // e.g. "ALRAJHI"
  nameAr: varchar('name_ar', { length: 255 }).notNull(),
  nameEn: varchar('name_en', { length: 255 }).notNull(),
  sectorId: integer('sector_id').references(() => sectors.id),
  isin: varchar('isin', { length: 50 }),
  marketType: varchar('market_type', { length: 50 }).default('TASI'), // TASI, Nomu, etc.
  complianceStatus: varchar('compliance_status', { length: 20 }),     // compliant, mixed, non_compliant
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('idx_stocks_symbol').on(table.symbol),
  index('idx_stocks_sector').on(table.sectorId),
]);

// ===== جدول كبار الملاك (Large Holders) =====
export const ownerRecords = pgTable('owner_records', {
  id: serial('id').primaryKey(),
  stockId: integer('stock_id').notNull().references(() => stocks.id),
  ownerNameAr: varchar('owner_name_ar', { length: 255 }).notNull(),
  ownerNameEn: varchar('owner_name_en', { length: 255 }),
  percentage: numeric('percentage', { precision: 5, scale: 2 }).notNull(), // e.g. 15.50
  change: numeric('change', { precision: 5, scale: 2 }),                 // e.g. -0.10
  date: date('date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('idx_owner_stock_date').on(table.stockId, table.date),
]);

// ===== جدول الأسعار اليومية (OHLCV) =====
export const dailyPrices = pgTable('daily_prices', {
  id: serial('id').primaryKey(),
  stockId: integer('stock_id').notNull().references(() => stocks.id),
  date: date('date').notNull(),
  open: numeric('open', { precision: 12, scale: 4 }).notNull(),
  high: numeric('high', { precision: 12, scale: 4 }).notNull(),
  low: numeric('low', { precision: 12, scale: 4 }).notNull(),
  close: numeric('close', { precision: 12, scale: 4 }).notNull(),
  previousClose: numeric('previous_close', { precision: 12, scale: 4 }),
  volume: numeric('volume', { precision: 18, scale: 0 }).notNull(),
  value: numeric('value', { precision: 18, scale: 2 }),             // القيمة المتداولة
  tradesCount: integer('trades_count'),                              // عدد الصفقات
  changeAmount: numeric('change_amount', { precision: 12, scale: 4 }),
  changePercent: numeric('change_percent', { precision: 8, scale: 4 }),
}, (table) => [
  uniqueIndex('idx_daily_prices_stock_date').on(table.stockId, table.date),
  index('idx_daily_prices_date').on(table.date),
]);

// ===== جدول المؤشرات الفنية المحسوبة =====
export const technicalIndicators = pgTable('technical_indicators', {
  id: serial('id').primaryKey(),
  stockId: integer('stock_id').notNull().references(() => stocks.id),
  date: date('date').notNull(),
  // المتوسطات المتحركة البسيطة
  sma5: numeric('sma_5', { precision: 12, scale: 4 }),
  sma10: numeric('sma_10', { precision: 12, scale: 4 }),
  sma20: numeric('sma_20', { precision: 12, scale: 4 }),
  sma50: numeric('sma_50', { precision: 12, scale: 4 }),
  sma100: numeric('sma_100', { precision: 12, scale: 4 }),
  sma200: numeric('sma_200', { precision: 12, scale: 4 }),
  // المتوسطات المتحركة الأسّية
  ema5: numeric('ema_5', { precision: 12, scale: 4 }),
  ema10: numeric('ema_10', { precision: 12, scale: 4 }),
  ema20: numeric('ema_20', { precision: 12, scale: 4 }),
  ema50: numeric('ema_50', { precision: 12, scale: 4 }),
  ema100: numeric('ema_100', { precision: 12, scale: 4 }),
  ema200: numeric('ema_200', { precision: 12, scale: 4 }),
  // مؤشرات أخرى
  rsi14: numeric('rsi_14', { precision: 8, scale: 4 }),
  macdLine: numeric('macd_line', { precision: 12, scale: 4 }),
  macdSignal: numeric('macd_signal', { precision: 12, scale: 4 }),
  macdHistogram: numeric('macd_histogram', { precision: 12, scale: 4 }),
  // التقييم النهائي
  overallRating: varchar('overall_rating', { length: 20 }), // STRONG_BUY, BUY, NEUTRAL, SELL, STRONG_SELL
  maRating: varchar('ma_rating', { length: 20 }),
  oscillatorRating: varchar('oscillator_rating', { length: 20 }),
}, (table) => [
  uniqueIndex('idx_tech_stock_date').on(table.stockId, table.date),
]);

// ===== جدول الإشارات الآلية =====
export const signals = pgTable('signals', {
  id: serial('id').primaryKey(),
  stockId: integer('stock_id').notNull().references(() => stocks.id),
  date: date('date').notNull(),
  signalType: varchar('signal_type', { length: 20 }).notNull(),         // BUY, SELL
  indicator: varchar('indicator', { length: 50 }).notNull(),             // RSI_OVERSOLD, MACD_CROSSOVER, etc.
  strength: varchar('strength', { length: 20 }),                         // STRONG, MODERATE, WEAK
  description: text('description'),
  priceAtSignal: numeric('price_at_signal', { precision: 12, scale: 4 }),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('idx_signals_stock_date').on(table.stockId, table.date),
  index('idx_signals_type').on(table.signalType),
]);

// ===== جدول التحركات المؤسسية =====
export const corporateActions = pgTable('corporate_actions', {
  id: serial('id').primaryKey(),
  stockId: integer('stock_id').notNull().references(() => stocks.id),
  actionType: varchar('action_type', { length: 50 }).notNull(),  // DIVIDEND, SPLIT, RIGHTS_ISSUE, etc.
  exDate: date('ex_date'),
  paymentDate: date('payment_date'),
  amount: numeric('amount', { precision: 12, scale: 4 }),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ===== جدول صفقات المحفظة الاستثمارية =====
export const portfolioTransactions = pgTable('portfolio_transactions', {
  id: serial('id').primaryKey(),
  stockId: integer('stock_id').notNull().references(() => stocks.id),
  type: varchar('type', { length: 10 }).notNull(),         // BUY, SELL
  quantity: numeric('quantity', { precision: 12, scale: 4 }).notNull(),
  price: numeric('price', { precision: 12, scale: 4 }).notNull(),
  fees: numeric('fees', { precision: 12, scale: 4 }).default('0'),
  tradeDate: timestamp('trade_date').defaultNow().notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('idx_portfolio_stock').on(table.stockId),
  index('idx_portfolio_date').on(table.tradeDate),
]);

// ===== جدول التنبيهات السعرية =====
export const alerts = pgTable('alerts', {
  id: serial('id').primaryKey(),
  stockId: integer('stock_id').notNull().references(() => stocks.id),
  targetPrice: numeric('target_price', { precision: 12, scale: 4 }).notNull(),
  condition: varchar('condition', { length: 20 }).notNull(), // ABOVE, BELOW
  isActive: boolean('is_active').default(true),
  isTriggered: boolean('is_triggered').default(false),
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow(),
  triggeredAt: timestamp('triggered_at'),
}, (table) => [
  index('idx_alerts_stock').on(table.stockId),
  index('idx_alerts_active').on(table.isActive),
]);

// ===== جدول السندات والصكوك (Bonds & Sukuk) =====
export const bonds = pgTable('bonds', {
  id: serial('id').primaryKey(),
  stockId: integer('stock_id').notNull().references(() => stocks.id),
  symbol: varchar('symbol', { length: 50 }).notNull(), // e.g. "ALRJF6371491"
  name: varchar('name', { length: 255 }),
  type: varchar('type', { length: 50 }).default('Sukuk'), // Sukuk, Bond
  yield: numeric('yield', { precision: 8, scale: 4 }),
  price: numeric('price', { precision: 12, scale: 4 }), // percentage of face value
  coupon: numeric('coupon', { precision: 8, scale: 4 }),
  maturityDate: varchar('maturity_date', { length: 50 }), // could be 'PERP' or date
  outstandingAmount: varchar('outstanding_amount', { length: 100 }), // e.g. "750M USD"
  faceValue: varchar('face_value', { length: 100 }), // e.g. "1,000.00 USD"
  ratingSP: varchar('rating_sp', { length: 20 }),
  ratingFitch: varchar('rating_fitch', { length: 20 }),
  currency: varchar('currency', { length: 10 }).default('SAR'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('idx_bonds_stock').on(table.stockId),
]);
