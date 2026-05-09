/**
 * محرك حساب المؤشرات الفنية
 * يعمل على بيانات OHLCV اليومية ويحسب جميع المؤشرات المطلوبة
 */

import type { DailyPrice } from '../data/seed-data';

// ===== المتوسط المتحرك البسيط =====
export function calculateSMA(closes: number[], period: number): (number | null)[] {
  const result: (number | null)[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      result.push(null);
      continue;
    }
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += closes[j];
    }
    result.push(Math.round((sum / period) * 10000) / 10000);
  }
  return result;
}

// ===== المتوسط المتحرك الأسّي =====
export function calculateEMA(closes: number[], period: number): (number | null)[] {
  if (!closes || closes.length < period) return closes ? closes.map(() => null) : [];
  const result: (number | null)[] = [];
  const multiplier = 2 / (period + 1);
  
  // أول قيمة EMA هي SMA
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += closes[i];
    result.push(null);
  }
  result[period - 1] = sum / period;
  
  for (let i = period; i < closes.length; i++) {
    const prevEma = result[i - 1]!;
    const ema = (closes[i] - prevEma) * multiplier + prevEma;
    result.push(Math.round(ema * 10000) / 10000);
  }
  
  return result;
}

// ===== مؤشر القوة النسبية RSI =====
export function calculateRSI(closes: number[], period = 14): (number | null)[] {
  const result: (number | null)[] = [];
  const gains: number[] = [];
  const losses: number[] = [];
  
  // حساب المكاسب والخسائر
  for (let i = 0; i < closes.length; i++) {
    if (i === 0) {
      gains.push(0);
      losses.push(0);
      result.push(null);
      continue;
    }
    const change = closes[i] - closes[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
    
    if (i < period) {
      result.push(null);
      continue;
    }
    
    if (i === period) {
      // أول حساب: متوسط بسيط
      let avgGain = 0;
      let avgLoss = 0;
      for (let j = 1; j <= period; j++) {
        avgGain += gains[j];
        avgLoss += losses[j];
      }
      avgGain /= period;
      avgLoss /= period;
      
      if (avgLoss === 0) {
        result.push(100);
      } else {
        const rs = avgGain / avgLoss;
        result.push(Math.round((100 - 100 / (1 + rs)) * 10000) / 10000);
      }
    } else {
      // الحسابات اللاحقة: تنعيم
      const prevResult = result[i - 1]!;
      const prevRS = prevResult === 100 ? Infinity : prevResult / (100 - prevResult);
      const prevAvgGain = prevRS === Infinity ? 1 : prevRS / (1 + prevRS);
      const prevAvgLoss = prevRS === Infinity ? 0 : 1 / (1 + prevRS);
      
      // طريقة Wilder
      const avgGain2 = (prevAvgGain * (period - 1) + gains[i]) / period;
      const avgLoss2 = (prevAvgLoss * (period - 1) + losses[i]) / period;
      
      if (avgLoss2 === 0) {
        result.push(100);
      } else {
        const rs2 = avgGain2 / avgLoss2;
        result.push(Math.round((100 - 100 / (1 + rs2)) * 10000) / 10000);
      }
    }
  }
  
  return result;
}

// ===== MACD =====
export interface MACDResult {
  macdLine: (number | null)[];
  signalLine: (number | null)[];
  histogram: (number | null)[];
}

export function calculateMACD(
  closes: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): MACDResult {
  const fastEMA = calculateEMA(closes, fastPeriod);
  const slowEMA = calculateEMA(closes, slowPeriod);
  
  const macdLine: (number | null)[] = [];
  const macdValues: number[] = [];
  
  for (let i = 0; i < closes.length; i++) {
    if (fastEMA[i] === null || slowEMA[i] === null) {
      macdLine.push(null);
    } else {
      const val = Math.round((fastEMA[i]! - slowEMA[i]!) * 10000) / 10000;
      macdLine.push(val);
      macdValues.push(val);
    }
  }
  
  // Signal Line (EMA of MACD)
  const signalEMA = calculateEMA(macdValues, signalPeriod);
  
  const signalLine: (number | null)[] = [];
  const histogram: (number | null)[] = [];
  let signalIdx = 0;
  
  for (let i = 0; i < closes.length; i++) {
    if (macdLine[i] === null) {
      signalLine.push(null);
      histogram.push(null);
    } else {
      const sig = signalEMA[signalIdx] ?? null;
      signalLine.push(sig);
      histogram.push(sig !== null && macdLine[i] !== null ? Math.round((macdLine[i]! - sig) * 10000) / 10000 : null);
      signalIdx++;
    }
  }
  
  return { macdLine, signalLine, histogram };
}

// ===== بولينجر باندز Bollinger Bands =====
export interface BollingerResult {
  upper: (number | null)[];
  middle: (number | null)[];
  lower: (number | null)[];
}

export function calculateBollingerBands(closes: number[], period = 20, multiplier = 2): BollingerResult {
  const middle = calculateSMA(closes, period);
  const upper: (number | null)[] = [];
  const lower: (number | null)[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (middle[i] === null) {
      upper.push(null);
      lower.push(null);
      continue;
    }

    // حساب الانحراف المعياري
    let sumSq = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sumSq += Math.pow(closes[j] - middle[i]!, 2);
    }
    const stdDev = Math.sqrt(sumSq / period);
    upper.push(Math.round((middle[i]! + multiplier * stdDev) * 10000) / 10000);
    lower.push(Math.round((middle[i]! - multiplier * stdDev) * 10000) / 10000);
  }

  return { upper, middle, lower };
}

// ===== حساب التقييم الفني الشامل =====
export type Rating = 'STRONG_BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG_SELL';

export interface TechnicalSummary {
  overallRating: Rating;
  maRating: Rating;
  oscillatorRating: Rating;
  buyCount: number;
  sellCount: number;
  neutralCount: number;
  maBuyCount: number;
  maSellCount: number;
  maNeutralCount: number;
  oscBuyCount: number;
  oscSellCount: number;
  oscNeutralCount: number;
  indicators: {
    sma5: number | null;
    sma10: number | null;
    sma20: number | null;
    sma30: number | null;
    sma50: number | null;
    sma100: number | null;
    sma200: number | null;
    ema5: number | null;
    ema10: number | null;
    ema20: number | null;
    ema30: number | null;
    ema50: number | null;
    ema100: number | null;
    ema200: number | null;
    rsi14: number | null;
    macdLine: number | null;
    macdSignal: number | null;
    macdHistogram: number | null;
    stochK: number | null;
    stochD: number | null;
    isGoldenCross: boolean;
    isDeathCross: boolean;
    patterns: string[];
  };
}

export interface PerformanceStats {
  '1W'?: number;
  '1M'?: number;
  '3M'?: number;
  '6M'?: number;
  '1Y'?: number;
  'YTD'?: number;
}

function ratingFromScore(buy: number, sell: number, total: number): Rating {
  const buyPercent = buy / total;
  const sellPercent = sell / total;
  
  if (buyPercent >= 0.6) return 'STRONG_BUY';
  if (buyPercent > sellPercent && buyPercent >= 0.4) return 'BUY';
  if (sellPercent >= 0.6) return 'STRONG_SELL';
  if (sellPercent > buyPercent && sellPercent >= 0.4) return 'SELL';
  return 'NEUTRAL';
}

function calculateStochastic(highs: number[], lows: number[], closes: number[], kPeriod = 14, dPeriod = 3) {
  const kValues: (number | null)[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (i < kPeriod - 1) {
      kValues.push(null);
      continue;
    }
    const highRange = highs.slice(i - kPeriod + 1, i + 1);
    const lowRange = lows.slice(i - kPeriod + 1, i + 1);
    const highestHigh = Math.max(...highRange);
    const lowestLow = Math.min(...lowRange);
    
    if (highestHigh === lowestLow) {
      kValues.push(50);
    } else {
      const k = ((closes[i] - lowestLow) / (highestHigh - lowestLow)) * 100;
      kValues.push(k);
    }
  }
  
  const dValues: (number | null)[] = [];
  for (let i = 0; i < kValues.length; i++) {
    if (i < kPeriod + dPeriod - 2) {
      dValues.push(null);
      continue;
    }
    const kRange = kValues.slice(i - dPeriod + 1, i + 1) as number[];
    const d = kRange.reduce((a, b) => a + b, 0) / dPeriod;
    dValues.push(d);
  }
  
  return { k: kValues, d: dValues };
}

export function computeTechnicalSummary(dailyPrices: DailyPrice[]): TechnicalSummary {
  if (!dailyPrices || dailyPrices.length === 0) {
    return {
      overallRating: 'NEUTRAL', maRating: 'NEUTRAL', oscillatorRating: 'NEUTRAL',
      buyCount: 0, sellCount: 0, neutralCount: 0, maBuyCount: 0, maSellCount: 0, maNeutralCount: 0,
      oscBuyCount: 0, oscSellCount: 0, oscNeutralCount: 0,
      indicators: { sma5: null, sma10: null, sma20: null, sma30: null, sma50: null, sma100: null, sma200: null, ema5: null, ema10: null, ema20: null, ema30: null, ema50: null, ema100: null, ema200: null, rsi14: null, macdLine: null, macdSignal: null, macdHistogram: null, stochK: null, stochD: null, isGoldenCross: false, isDeathCross: false, patterns: [] }
    };
  }
  const closes = dailyPrices.map(p => p.close);
  const highs = dailyPrices.map(p => p.high);
  const lows = dailyPrices.map(p => p.low);
  const lastClose = closes[closes.length - 1];
  
  // حساب المتوسطات المتحركة البسيطة
  const sma5 = calculateSMA(closes, 5);
  const sma10 = calculateSMA(closes, 10);
  const sma20 = calculateSMA(closes, 20);
  const sma30 = calculateSMA(closes, 30);
  const sma50 = calculateSMA(closes, 50);
  const sma100 = calculateSMA(closes, 100);
  const sma200 = calculateSMA(closes, 200);
  
  // حساب المتوسطات المتحركة الأسّية
  const ema5 = calculateEMA(closes, 5);
  const ema10 = calculateEMA(closes, 10);
  const ema20 = calculateEMA(closes, 20);
  const ema30 = calculateEMA(closes, 30);
  const ema50 = calculateEMA(closes, 50);
  const ema100 = calculateEMA(closes, 100);
  const ema200 = calculateEMA(closes, 200);
  
  // حساب RSI
  const rsi = calculateRSI(closes, 14);
  
  // حساب MACD
  const macd = calculateMACD(closes);

  // حساب الاستوكاستيك
  const stoch = calculateStochastic(highs, lows, closes);
  
  // آخر قيم
  const lastIdx = closes.length - 1;
  const indicators = {
    sma5: sma5[lastIdx],
    sma10: sma10[lastIdx],
    sma20: sma20[lastIdx],
    sma30: sma30[lastIdx],
    sma50: sma50[lastIdx],
    sma100: sma100[lastIdx],
    sma200: sma200[lastIdx],
    ema5: ema5[lastIdx],
    ema10: ema10[lastIdx],
    ema20: ema20[lastIdx],
    ema30: ema30[lastIdx],
    ema50: ema50[lastIdx],
    ema100: ema100[lastIdx],
    ema200: ema200[lastIdx],
    rsi14: rsi[lastIdx],
    macdLine: macd.macdLine[lastIdx],
    macdSignal: macd.signalLine[lastIdx],
    macdHistogram: macd.histogram[lastIdx],
    stochK: stoch.k[lastIdx],
    stochD: stoch.d[lastIdx],
    isGoldenCross: (sma50[lastIdx] !== null && sma200[lastIdx] !== null && sma50[lastIdx]! > sma200[lastIdx]! && sma50[lastIdx - 1]! <= sma200[lastIdx - 1]!),
    isDeathCross: (sma50[lastIdx] !== null && sma200[lastIdx] !== null && sma50[lastIdx]! < sma200[lastIdx]! && sma50[lastIdx - 1]! >= sma200[lastIdx - 1]!),
    patterns: detectPatterns(dailyPrices),
  };
  
  // ===== تقييم المتوسطات المتحركة =====
  let maBuy = 0, maSell = 0, maNeutral = 0;
  const allMAs = [
    indicators.sma5, indicators.sma10, indicators.sma20, indicators.sma30, indicators.sma50, indicators.sma100, indicators.sma200,
    indicators.ema5, indicators.ema10, indicators.ema20, indicators.ema30, indicators.ema50, indicators.ema100, indicators.ema200,
  ];
  
  for (const ma of allMAs) {
    if (ma === null) continue;
    if (lastClose > ma) maBuy++;
    else if (lastClose < ma) maSell++;
    else maNeutral++;
  }
  
  // ===== تقييم المذبذبات =====
  let oscBuy = 0, oscSell = 0, oscNeutral = 0;
  
  // RSI
  if (indicators.rsi14 !== null) {
    if (indicators.rsi14 < 30) oscBuy++;
    else if (indicators.rsi14 > 70) oscSell++;
    else oscNeutral++;
  }
  
  // MACD
  if (indicators.macdHistogram !== null) {
    if (indicators.macdHistogram > 0) oscBuy++;
    else if (indicators.macdHistogram < 0) oscSell++;
    else oscNeutral++;
  }

  // Stochastic
  if (indicators.stochK !== null) {
    if (indicators.stochK < 20) oscBuy++;
    else if (indicators.stochK > 80) oscSell++;
    else oscNeutral++;
  }

  // Golden Cross (Strong Buy signal)
  if (indicators.isGoldenCross) maBuy += 2;
  // Death Cross (Strong Sell signal)
  if (indicators.isDeathCross) maSell += 2;
  
  const totalMA = maBuy + maSell + maNeutral || 1;
  const totalOsc = oscBuy + oscSell + oscNeutral || 1;
  
  const maRating = ratingFromScore(maBuy, maSell, totalMA);
  const oscillatorRating = ratingFromScore(oscBuy, oscSell, totalOsc);
  
  const totalBuy = maBuy + oscBuy;
  const totalSell = maSell + oscSell;
  const totalNeutral = maNeutral + oscNeutral;
  const total = totalBuy + totalSell + totalNeutral || 1;
  const overallRating = ratingFromScore(totalBuy, totalSell, total);
  
  return {
    overallRating,
    maRating,
    oscillatorRating,
    buyCount: totalBuy,
    sellCount: totalSell,
    neutralCount: totalNeutral,
    maBuyCount: maBuy,
    maSellCount: maSell,
    maNeutralCount: maNeutral,
    oscBuyCount: oscBuy,
    oscSellCount: oscSell,
    oscNeutralCount: oscNeutral,
    indicators,
  };
}

export function computePerformanceStats(dailyPrices: DailyPrice[]): PerformanceStats {
  if (!dailyPrices || dailyPrices.length === 0) return {};
  
  const lastPrice = dailyPrices[dailyPrices.length - 1].close;
  const stats: PerformanceStats = {};
  
  const findPerformance = (lookbackDays: number) => {
    if (dailyPrices.length <= lookbackDays) return undefined;
    const pastPrice = dailyPrices[dailyPrices.length - 1 - lookbackDays].close;
    return pastPrice > 0 ? ((lastPrice - pastPrice) / pastPrice) * 100 : 0;
  };

  // التقريب للإبقاء على الأرقام نظيفة
  const p = (val: number | undefined) => val !== undefined ? Math.round(val * 100) / 100 : undefined;

  stats['1W'] = p(findPerformance(5));
  stats['1M'] = p(findPerformance(22));
  stats['3M'] = p(findPerformance(66));
  stats['6M'] = p(findPerformance(132));
  stats['1Y'] = p(findPerformance(252));
  
  // حساب YTD (من بداية السنة الحالية في البيانات)
  const lastDate = new Date(dailyPrices[dailyPrices.length - 1].date);
  const startOfYear = dailyPrices.find(d => new Date(d.date).getFullYear() === lastDate.getFullYear());
  if (startOfYear && startOfYear.close > 0) {
    stats['YTD'] = p(((lastPrice - startOfYear.close) / startOfYear.close) * 100);
  }

  return stats;
}

// ===== حساب بيانات الرسم البياني للمؤشرات مع الزمن =====
export interface ChartIndicatorData {
  sma20: { time: string; value: number }[];
  sma50: { time: string; value: number }[];
  ema20: { time: string; value: number }[];
  rsi: { time: string; value: number }[];
  macd: { time: string; value: number }[];
  macdSignal: { time: string; value: number }[];
  macdHistogram: { time: string; value: number }[];
  bollingerUpper: { time: string; value: number }[];
  bollingerMiddle: { time: string; value: number }[];
  bollingerLower: { time: string; value: number }[];
}

export function computeChartIndicators(dailyPrices: DailyPrice[]): ChartIndicatorData {
  if (!dailyPrices || dailyPrices.length === 0) {
    return { sma20: [], sma50: [], ema20: [], rsi: [], macd: [], macdSignal: [], macdHistogram: [], bollingerUpper: [], bollingerMiddle: [], bollingerLower: [] };
  }
  const closes = dailyPrices.map(p => p.close);
  
  const sma20Vals = calculateSMA(closes, 20);
  const sma50Vals = calculateSMA(closes, 50);
  const ema20Vals = calculateEMA(closes, 20);
  const rsiVals = calculateRSI(closes, 14);
  const macdResult = calculateMACD(closes);
  
  const mapWithTime = (values: (number | null)[]): { time: string; value: number }[] => {
    const result: { time: string; value: number }[] = [];
    for (let i = 0; i < values.length; i++) {
      if (values[i] !== null) {
        result.push({ time: dailyPrices[i].date, value: values[i]! });
      }
    }
    return result;
  };
  
  return {
    sma20: mapWithTime(sma20Vals),
    sma50: mapWithTime(sma50Vals),
    ema20: mapWithTime(ema20Vals),
    rsi: mapWithTime(rsiVals),
    macd: mapWithTime(macdResult.macdLine),
    macdSignal: mapWithTime(macdResult.signalLine),
    macdHistogram: mapWithTime(macdResult.histogram),
    bollingerUpper: mapWithTime(calculateBollingerBands(closes).upper),
    bollingerMiddle: mapWithTime(calculateBollingerBands(closes).middle),
    bollingerLower: mapWithTime(calculateBollingerBands(closes).lower),
  };
}

// ===== كاشف الأنماط الفنية =====
export function detectPatterns(prices: DailyPrice[]): string[] {
  if (prices.length < 5) return [];
  const latest = prices[prices.length - 1];
  const prev = prices[prices.length - 2];
  const patterns: string[] = [];

  // 1. Doji
  const bodySize = Math.abs(latest.close - latest.open);
  const totalSize = latest.high - latest.low;
  if (bodySize / (totalSize || 1) < 0.1) patterns.push('Doji (حيرة)');

  // 2. Engulfing
  const isBullishEngulfing = latest.close > latest.open && prev.close < prev.open && 
                             latest.close > prev.open && latest.open < prev.close;
  if (isBullishEngulfing) patterns.push('Bullish Engulfing (ابتلاع شرائي)');

  const isBearishEngulfing = latest.close < latest.open && prev.close > prev.open && 
                             latest.close < prev.open && latest.open > prev.close;
  if (isBearishEngulfing) patterns.push('Bearish Engulfing (ابتلاع بيعي)');

  // 3. Hammer
  const lowerShadow = Math.min(latest.open, latest.close) - latest.low;
  const upperShadow = latest.high - Math.max(latest.open, latest.close);
  if (lowerShadow > bodySize * 2 && upperShadow < bodySize * 0.5) patterns.push('Hammer (مطرقة)');

  return patterns;
}

// ===== متوسط المدى الحقيقي ATR =====
export function calculateATR(highs: number[], lows: number[], closes: number[], period = 14): (number | null)[] {
  const result: (number | null)[] = [];
  const trs: number[] = [];
  
  for (let i = 0; i < closes.length; i++) {
    if (i === 0) {
      trs.push(highs[i] - lows[i]);
      result.push(null);
      continue;
    }
    const tr = Math.max(
      highs[i] - lows[i],
      Math.abs(highs[i] - closes[i - 1]),
      Math.abs(lows[i] - closes[i - 1])
    );
    trs.push(tr);
    
    if (i < period) {
      result.push(null);
    } else if (i === period) {
      const initialATR = trs.slice(1, period + 1).reduce((a, b) => a + b, 0) / period;
      result.push(initialATR);
    } else {
      const prevATR = result[i - 1]!;
      const atr = (prevATR * (period - 1) + tr) / period;
      result.push(atr);
    }
  }
  return result;
}

// ===== مؤشر سوبر تريند SuperTrend =====
export function calculateSuperTrend(highs: number[], lows: number[], closes: number[], period = 10, multiplier = 3) {
  const atr = calculateATR(highs, lows, closes, period);
  const trend: number[] = []; // 1 for UP, -1 for DOWN
  const upperBand: (number | null)[] = [];
  const lowerBand: (number | null)[] = [];
  const superTrend: (number | null)[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (atr[i] === null) {
      upperBand.push(null);
      lowerBand.push(null);
      trend.push(1);
      superTrend.push(null);
      continue;
    }

    const mid = (highs[i] + lows[i]) / 2;
    let basicUpper = mid + multiplier * atr[i]!;
    let basicLower = mid - multiplier * atr[i]!;

    const prevUpper = upperBand[i - 1] || basicUpper;
    const prevLower = lowerBand[i - 1] || basicLower;
    const prevClose = closes[i - 1];

    const currentUpper = (basicUpper < prevUpper || prevClose > prevUpper) ? basicUpper : prevUpper;
    const currentLower = (basicLower > prevLower || prevClose < prevLower) ? basicLower : prevLower;

    upperBand.push(currentUpper);
    lowerBand.push(currentLower);

    let currentTrend = trend[i - 1] || 1;
    if (currentTrend === 1 && closes[i] < currentLower) currentTrend = -1;
    else if (currentTrend === -1 && closes[i] > currentUpper) currentTrend = 1;
    
    trend.push(currentTrend);
    superTrend.push(currentTrend === 1 ? currentLower : currentUpper);
  }

  return { superTrend, trend };
}

// ===== مؤشر ويليامز Williams %R =====
export function calculateWilliamsR(highs: number[], lows: number[], closes: number[], period = 14): (number | null)[] {
  const result: (number | null)[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      result.push(null);
      continue;
    }
    const highRange = Math.max(...highs.slice(i - period + 1, i + 1));
    const lowRange = Math.min(...lows.slice(i - period + 1, i + 1));
    const r = ((highRange - closes[i]) / (highRange - lowRange || 1)) * -100;
    result.push(r);
  }
  return result;
}
