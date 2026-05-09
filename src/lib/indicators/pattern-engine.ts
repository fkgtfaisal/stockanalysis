/**
 * محرك التعرف الآلي على النماذج الفنية
 * يكتشف أنماط الشموع اليابانية والنماذج السعرية الكلاسيكية
 */

import type { DailyPrice } from '../data/seed-data';

// ===== الأنواع =====
export type PatternSignal = 'bullish' | 'bearish' | 'neutral';
export type PatternStrength = 'strong' | 'moderate' | 'weak';
export type PatternCategory = 'candlestick' | 'chart' | 'level';

export interface DetectedPattern {
  id: string;
  nameEn: string;
  nameAr: string;
  signal: PatternSignal;
  strength: PatternStrength;
  category: PatternCategory;
  date: string;
  description: string;
  reliability: number; // 0-100
}

export interface SupportResistance {
  price: number;
  type: 'support' | 'resistance';
  strength: number; // number of touches
  lastTouchDate: string;
}

export interface PatternAnalysis {
  patterns: DetectedPattern[];
  supportResistance: SupportResistance[];
  summary: { bullish: number; bearish: number; neutral: number };
}

// ===== أدوات مساعدة =====
function bodySize(p: DailyPrice): number {
  return Math.abs(p.close - p.open);
}

function totalRange(p: DailyPrice): number {
  return p.high - p.low || 0.01;
}

function upperShadow(p: DailyPrice): number {
  return p.high - Math.max(p.open, p.close);
}

function lowerShadow(p: DailyPrice): number {
  return Math.min(p.open, p.close) - p.low;
}

function isBullish(p: DailyPrice): boolean {
  return p.close > p.open;
}

function isBearish(p: DailyPrice): boolean {
  return p.close < p.open;
}

// ===== كاشف أنماط الشموع اليابانية =====

function detectDoji(prices: DailyPrice[]): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  for (let i = Math.max(0, prices.length - 10); i < prices.length; i++) {
    const p = prices[i];
    const body = bodySize(p);
    const range = totalRange(p);
    if (range > 0 && body / range < 0.1) {
      results.push({
        id: `doji-${p.date}`, nameEn: 'Doji', nameAr: 'دوجي (حيرة)',
        signal: 'neutral', strength: 'moderate', category: 'candlestick',
        date: p.date, description: 'يشير إلى حالة تردد بين المشترين والبائعين، وقد ينذر بانعكاس الاتجاه.',
        reliability: 60,
      });
    }
  }
  return results;
}

function detectHammer(prices: DailyPrice[]): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  for (let i = Math.max(1, prices.length - 10); i < prices.length; i++) {
    const p = prices[i];
    const body = bodySize(p);
    const ls = lowerShadow(p);
    const us = upperShadow(p);
    // مطرقة: ذيل سفلي طويل، جسم صغير في الأعلى
    if (ls > body * 2 && us < body * 0.5 && body > 0) {
      // التحقق من وجود اتجاه هابط سابق
      const prevDown = i >= 3 && prices[i - 1].close < prices[i - 3].close;
      if (prevDown) {
        results.push({
          id: `hammer-${p.date}`, nameEn: 'Hammer', nameAr: 'مطرقة',
          signal: 'bullish', strength: 'strong', category: 'candlestick',
          date: p.date, description: 'نمط انعكاسي صعودي يظهر بعد اتجاه هابط، يشير لاحتمال ارتداد السعر.',
          reliability: 75,
        });
      }
    }
    // نجمة ساقطة: ذيل علوي طويل، جسم صغير في الأسفل
    if (us > body * 2 && ls < body * 0.5 && body > 0) {
      const prevUp = i >= 3 && prices[i - 1].close > prices[i - 3].close;
      if (prevUp) {
        results.push({
          id: `shootingstar-${p.date}`, nameEn: 'Shooting Star', nameAr: 'نجمة ساقطة',
          signal: 'bearish', strength: 'strong', category: 'candlestick',
          date: p.date, description: 'نمط انعكاسي هبوطي يظهر بعد اتجاه صاعد، يشير لاحتمال تراجع السعر.',
          reliability: 72,
        });
      }
    }
  }
  return results;
}

function detectEngulfing(prices: DailyPrice[]): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  for (let i = Math.max(1, prices.length - 10); i < prices.length; i++) {
    const curr = prices[i];
    const prev = prices[i - 1];
    // ابتلاع شرائي
    if (isBullish(curr) && isBearish(prev) && curr.close > prev.open && curr.open < prev.close) {
      results.push({
        id: `bull-engulf-${curr.date}`, nameEn: 'Bullish Engulfing', nameAr: 'ابتلاع شرائي',
        signal: 'bullish', strength: 'strong', category: 'candlestick',
        date: curr.date, description: 'شمعة صاعدة تبتلع الشمعة الهابطة السابقة بالكامل، إشارة شراء قوية.',
        reliability: 78,
      });
    }
    // ابتلاع بيعي
    if (isBearish(curr) && isBullish(prev) && curr.close < prev.open && curr.open > prev.close) {
      results.push({
        id: `bear-engulf-${curr.date}`, nameEn: 'Bearish Engulfing', nameAr: 'ابتلاع بيعي',
        signal: 'bearish', strength: 'strong', category: 'candlestick',
        date: curr.date, description: 'شمعة هابطة تبتلع الشمعة الصاعدة السابقة بالكامل، إشارة بيع قوية.',
        reliability: 78,
      });
    }
  }
  return results;
}

function detectMorningStar(prices: DailyPrice[]): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  for (let i = Math.max(2, prices.length - 10); i < prices.length; i++) {
    const first = prices[i - 2];
    const second = prices[i - 1];
    const third = prices[i];
    const secondBody = bodySize(second);
    const secondRange = totalRange(second);
    // نجمة الصباح
    if (isBearish(first) && secondBody / (secondRange || 1) < 0.3 && isBullish(third) && third.close > (first.open + first.close) / 2) {
      results.push({
        id: `morning-star-${third.date}`, nameEn: 'Morning Star', nameAr: 'نجمة الصباح',
        signal: 'bullish', strength: 'strong', category: 'candlestick',
        date: third.date, description: 'نمط انعكاسي ثلاثي من 3 شموع، يشير لنهاية الاتجاه الهابط وبداية صعود.',
        reliability: 82,
      });
    }
    // نجمة المساء
    if (isBullish(first) && secondBody / (secondRange || 1) < 0.3 && isBearish(third) && third.close < (first.open + first.close) / 2) {
      results.push({
        id: `evening-star-${third.date}`, nameEn: 'Evening Star', nameAr: 'نجمة المساء',
        signal: 'bearish', strength: 'strong', category: 'candlestick',
        date: third.date, description: 'نمط انعكاسي ثلاثي من 3 شموع، يشير لنهاية الاتجاه الصاعد وبداية هبوط.',
        reliability: 82,
      });
    }
  }
  return results;
}

function detectThreeSoldiers(prices: DailyPrice[]): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  for (let i = Math.max(2, prices.length - 10); i < prices.length; i++) {
    const a = prices[i - 2], b = prices[i - 1], c = prices[i];
    // ثلاثة جنود بيض
    if (isBullish(a) && isBullish(b) && isBullish(c) && b.close > a.close && c.close > b.close && b.open > a.open && c.open > b.open) {
      results.push({
        id: `3soldiers-${c.date}`, nameEn: 'Three White Soldiers', nameAr: 'ثلاثة جنود بيض',
        signal: 'bullish', strength: 'strong', category: 'candlestick',
        date: c.date, description: 'ثلاث شموع صاعدة متتالية بأجسام كبيرة، تأكيد قوي لاستمرار الصعود.',
        reliability: 80,
      });
    }
    // ثلاثة غربان سود
    if (isBearish(a) && isBearish(b) && isBearish(c) && b.close < a.close && c.close < b.close && b.open < a.open && c.open < b.open) {
      results.push({
        id: `3crows-${c.date}`, nameEn: 'Three Black Crows', nameAr: 'ثلاثة غربان سود',
        signal: 'bearish', strength: 'strong', category: 'candlestick',
        date: c.date, description: 'ثلاث شموع هابطة متتالية بأجسام كبيرة، تأكيد قوي لاستمرار الهبوط.',
        reliability: 80,
      });
    }
  }
  return results;
}

function detectHarami(prices: DailyPrice[]): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  for (let i = Math.max(1, prices.length - 10); i < prices.length; i++) {
    const prev = prices[i - 1], curr = prices[i];
    const prevBody = bodySize(prev);
    const currBody = bodySize(curr);
    if (currBody < prevBody * 0.5 && Math.max(curr.open, curr.close) < Math.max(prev.open, prev.close) && Math.min(curr.open, curr.close) > Math.min(prev.open, prev.close)) {
      if (isBearish(prev) && isBullish(curr)) {
        results.push({
          id: `bull-harami-${curr.date}`, nameEn: 'Bullish Harami', nameAr: 'حرامي شرائي',
          signal: 'bullish', strength: 'moderate', category: 'candlestick',
          date: curr.date, description: 'شمعة صغيرة داخل نطاق الشمعة السابقة الكبيرة، إشارة محتملة للانعكاس الصعودي.',
          reliability: 65,
        });
      }
      if (isBullish(prev) && isBearish(curr)) {
        results.push({
          id: `bear-harami-${curr.date}`, nameEn: 'Bearish Harami', nameAr: 'حرامي بيعي',
          signal: 'bearish', strength: 'moderate', category: 'candlestick',
          date: curr.date, description: 'شمعة صغيرة داخل نطاق الشمعة السابقة الكبيرة، إشارة محتملة للانعكاس الهبوطي.',
          reliability: 65,
        });
      }
    }
  }
  return results;
}

// ===== كاشف النماذج السعرية الكلاسيكية =====

function detectDoubleTopBottom(prices: DailyPrice[]): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  if (prices.length < 30) return results;
  const recent = prices.slice(-60);
  const highs = recent.map(p => p.high);
  const lows = recent.map(p => p.low);
  const tolerance = 0.02; // 2%

  // Double Top
  for (let i = 10; i < highs.length - 5; i++) {
    const isLocalHigh = highs[i] >= Math.max(...highs.slice(Math.max(0, i - 5), i), ...highs.slice(i + 1, i + 6));
    if (!isLocalHigh) continue;
    for (let j = i + 8; j < highs.length; j++) {
      const isSecondHigh = highs[j] >= Math.max(...highs.slice(Math.max(0, j - 5), j), ...highs.slice(j + 1, Math.min(highs.length, j + 6)));
      if (!isSecondHigh) continue;
      if (Math.abs(highs[i] - highs[j]) / highs[i] < tolerance) {
        const valley = Math.min(...lows.slice(i, j));
        if (valley < highs[i] * 0.97) {
          results.push({
            id: `double-top-${recent[j].date}`, nameEn: 'Double Top', nameAr: 'قمة مزدوجة',
            signal: 'bearish', strength: 'strong', category: 'chart',
            date: recent[j].date, description: `قمتان متقاربتان عند ${highs[i].toFixed(2)} ريال، نموذج انعكاسي هبوطي كلاسيكي.`,
            reliability: 70,
          });
          break;
        }
      }
    }
  }

  // Double Bottom
  for (let i = 10; i < lows.length - 5; i++) {
    const isLocalLow = lows[i] <= Math.min(...lows.slice(Math.max(0, i - 5), i), ...lows.slice(i + 1, i + 6));
    if (!isLocalLow) continue;
    for (let j = i + 8; j < lows.length; j++) {
      const isSecondLow = lows[j] <= Math.min(...lows.slice(Math.max(0, j - 5), j), ...lows.slice(j + 1, Math.min(lows.length, j + 6)));
      if (!isSecondLow) continue;
      if (Math.abs(lows[i] - lows[j]) / lows[i] < tolerance) {
        const peak = Math.max(...highs.slice(i, j));
        if (peak > lows[i] * 1.03) {
          results.push({
            id: `double-bottom-${recent[j].date}`, nameEn: 'Double Bottom', nameAr: 'قاع مزدوج',
            signal: 'bullish', strength: 'strong', category: 'chart',
            date: recent[j].date, description: `قاعان متقاربان عند ${lows[i].toFixed(2)} ريال، نموذج انعكاسي صعودي كلاسيكي.`,
            reliability: 70,
          });
          break;
        }
      }
    }
  }

  return results;
}

function detectHeadAndShoulders(prices: DailyPrice[]): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  if (prices.length < 40) return results;
  const recent = prices.slice(-80);
  const highs = recent.map(p => p.high);
  const tolerance = 0.03;

  // نبحث عن 3 قمم: الوسطى أعلى
  for (let i = 10; i < highs.length - 20; i++) {
    const leftShoulder = highs[i];
    for (let j = i + 8; j < highs.length - 10; j++) {
      const head = highs[j];
      if (head <= leftShoulder) continue;
      for (let k = j + 8; k < highs.length; k++) {
        const rightShoulder = highs[k];
        if (Math.abs(leftShoulder - rightShoulder) / leftShoulder < tolerance && head > leftShoulder * 1.02) {
          results.push({
            id: `h-and-s-${recent[k].date}`, nameEn: 'Head and Shoulders', nameAr: 'رأس وكتفين',
            signal: 'bearish', strength: 'strong', category: 'chart',
            date: recent[k].date, description: 'نموذج انعكاسي هبوطي كلاسيكي، كسر خط العنق يؤكد الهبوط.',
            reliability: 75,
          });
          return results; // واحد يكفي
        }
      }
    }
  }
  return results;
}

// ===== كاشف مستويات الدعم والمقاومة =====

function detectSupportResistance(prices: DailyPrice[]): SupportResistance[] {
  if (prices.length < 20) return [];
  const levels: SupportResistance[] = [];
  const recent = prices.slice(-120);
  const tolerance = 0.015; // 1.5%

  // إيجاد القمم والقيعان المحلية
  const pivots: { price: number; type: 'high' | 'low'; date: string }[] = [];
  for (let i = 2; i < recent.length - 2; i++) {
    if (recent[i].high >= recent[i - 1].high && recent[i].high >= recent[i - 2].high && recent[i].high >= recent[i + 1].high && recent[i].high >= recent[i + 2].high) {
      pivots.push({ price: recent[i].high, type: 'high', date: recent[i].date });
    }
    if (recent[i].low <= recent[i - 1].low && recent[i].low <= recent[i - 2].low && recent[i].low <= recent[i + 1].low && recent[i].low <= recent[i + 2].low) {
      pivots.push({ price: recent[i].low, type: 'low', date: recent[i].date });
    }
  }

  // تجميع المستويات المتقاربة
  const clusters: { price: number; touches: number; type: 'support' | 'resistance'; lastDate: string }[] = [];
  for (const pivot of pivots) {
    let found = false;
    for (const cluster of clusters) {
      if (Math.abs(pivot.price - cluster.price) / cluster.price < tolerance) {
        cluster.price = (cluster.price * cluster.touches + pivot.price) / (cluster.touches + 1);
        cluster.touches++;
        cluster.lastDate = pivot.date;
        found = true;
        break;
      }
    }
    if (!found) {
      clusters.push({
        price: pivot.price,
        touches: 1,
        type: pivot.type === 'high' ? 'resistance' : 'support',
        lastDate: pivot.date,
      });
    }
  }

  // إرجاع المستويات القوية (لمست مرتين على الأقل)
  const lastClose = prices[prices.length - 1].close;
  return clusters
    .filter(c => c.touches >= 2)
    .map(c => ({
      price: Math.round(c.price * 100) / 100,
      type: c.price > lastClose ? 'resistance' as const : 'support' as const,
      strength: c.touches,
      lastTouchDate: c.lastDate,
    }))
    .sort((a, b) => b.price - a.price)
    .slice(0, 8);
}

// ===== الدالة الرئيسية =====

export function analyzePatterns(prices: DailyPrice[]): PatternAnalysis {
  if (!prices || prices.length < 5) {
    return { patterns: [], supportResistance: [], summary: { bullish: 0, bearish: 0, neutral: 0 } };
  }

  const allPatterns: DetectedPattern[] = [
    ...detectDoji(prices),
    ...detectHammer(prices),
    ...detectEngulfing(prices),
    ...detectMorningStar(prices),
    ...detectThreeSoldiers(prices),
    ...detectHarami(prices),
    ...detectDoubleTopBottom(prices),
    ...detectHeadAndShoulders(prices),
  ];

  // إزالة التكرار وترتيب حسب التاريخ (الأحدث أولاً)
  const seen = new Set<string>();
  const patterns = allPatterns
    .filter(p => { if (seen.has(p.id)) return false; seen.add(p.id); return true; })
    .sort((a, b) => b.date.localeCompare(a.date));

  const supportResistance = detectSupportResistance(prices);

  const summary = {
    bullish: patterns.filter(p => p.signal === 'bullish').length,
    bearish: patterns.filter(p => p.signal === 'bearish').length,
    neutral: patterns.filter(p => p.signal === 'neutral').length,
  };

  return { patterns, supportResistance, summary };
}
