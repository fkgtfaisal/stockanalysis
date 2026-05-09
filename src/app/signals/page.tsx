'use client';

import { useEffect, useMemo, useState } from 'react';
import { fetchAllStocksData } from '@/lib/actions';
import type { StockWithData } from '@/lib/data/seed-data';
import { computeTechnicalSummary, type Rating } from '@/lib/indicators/technical-engine';
import Link from 'next/link';

interface StockSignal {
  symbol: string;
  nameAr: string;
  sector: string;
  close: number;
  changePercent: number;
  signalType: 'BUY' | 'SELL';
  indicator: string;
  indicatorLabel: string;
  strength: 'قوية' | 'متوسطة' | 'ضعيفة';
  description: string;
  rsi: number | null;
  macdHistogram: number | null;
  overallRating: Rating;
}

const RATING_LABELS: Record<Rating, string> = {
  STRONG_BUY: 'شراء قوي',
  BUY: 'شراء',
  NEUTRAL: 'حياد',
  SELL: 'بيع',
  STRONG_SELL: 'بيع قوي',
};

function deriveSignals(stocks: StockWithData[]): StockSignal[] {
  const signals: StockSignal[] = [];

  for (const stock of stocks) {
    if (!stock.latestPrice || stock.dailyPrices.length < 50) continue;
    const summary = computeTechnicalSummary(stock.dailyPrices);
    const rsi = summary.indicators.rsi14;
    const macdH = summary.indicators.macdHistogram;
    const close = stock.latestPrice.close;

    // RSI Oversold → إشارة شراء
    if (rsi !== null && rsi < 30) {
      signals.push({
        symbol: stock.symbol,
        nameAr: stock.nameAr,
        sector: stock.sector.nameAr,
        close,
        changePercent: stock.latestPrice.changePercent,
        signalType: 'BUY',
        indicator: 'RSI_OVERSOLD',
        indicatorLabel: 'RSI تشبع بيعي',
        strength: rsi < 20 ? 'قوية' : 'متوسطة',
        description: `مؤشر RSI وصل إلى ${rsi.toFixed(1)} مما يشير إلى تشبع بيعي وفرصة ارتداد محتملة`,
        rsi,
        macdHistogram: macdH,
        overallRating: summary.overallRating,
      });
    }

    // RSI Overbought → إشارة بيع
    if (rsi !== null && rsi > 70) {
      signals.push({
        symbol: stock.symbol,
        nameAr: stock.nameAr,
        sector: stock.sector.nameAr,
        close,
        changePercent: stock.latestPrice.changePercent,
        signalType: 'SELL',
        indicator: 'RSI_OVERBOUGHT',
        indicatorLabel: 'RSI تشبع شرائي',
        strength: rsi > 80 ? 'قوية' : 'متوسطة',
        description: `مؤشر RSI وصل إلى ${rsi.toFixed(1)} مما يشير إلى تشبع شرائي وضغط بيعي محتمل`,
        rsi,
        macdHistogram: macdH,
        overallRating: summary.overallRating,
      });
    }

    // MACD Bullish → تقاطع إيجابي
    if (macdH !== null && macdH > 0 && summary.indicators.macdLine !== null && summary.indicators.macdSignal !== null) {
      const diff = Math.abs(summary.indicators.macdLine - summary.indicators.macdSignal);
      if (diff < 0.5) {
        signals.push({
          symbol: stock.symbol,
          nameAr: stock.nameAr,
          sector: stock.sector.nameAr,
          close,
          changePercent: stock.latestPrice.changePercent,
          signalType: 'BUY',
          indicator: 'MACD_BULLISH_CROSS',
          indicatorLabel: 'MACD تقاطع صاعد',
          strength: 'متوسطة',
          description: `تقاطع خط MACD فوق خط الإشارة، مما يشير إلى زخم صاعد`,
          rsi,
          macdHistogram: macdH,
          overallRating: summary.overallRating,
        });
      }
    }

    // السعر أعلى من المتوسطات → اتجاه صاعد (Strong Buy)
    if (summary.overallRating === 'STRONG_BUY') {
      signals.push({
        symbol: stock.symbol,
        nameAr: stock.nameAr,
        sector: stock.sector.nameAr,
        close,
        changePercent: stock.latestPrice.changePercent,
        signalType: 'BUY',
        indicator: 'MA_STRONG_BUY',
        indicatorLabel: 'اتجاه صاعد قوي',
        strength: 'قوية',
        description: `السعر فوق جميع المتوسطات المتحركة الرئيسية مع مؤشرات إيجابية متعددة`,
        rsi,
        macdHistogram: macdH,
        overallRating: summary.overallRating,
      });
    }

    // اتجاه هابط قوي
    if (summary.overallRating === 'STRONG_SELL') {
      signals.push({
        symbol: stock.symbol,
        nameAr: stock.nameAr,
        sector: stock.sector.nameAr,
        close,
        changePercent: stock.latestPrice.changePercent,
        signalType: 'SELL',
        indicator: 'MA_STRONG_SELL',
        indicatorLabel: 'اتجاه هابط قوي',
        strength: 'قوية',
        description: `السعر تحت جميع المتوسطات المتحركة الرئيسية مع مؤشرات سلبية متعددة`,
        rsi,
        macdHistogram: macdH,
        overallRating: summary.overallRating,
      });
    }

    // Golden Cross
    if (summary.indicators.isGoldenCross) {
      signals.push({
        symbol: stock.symbol,
        nameAr: stock.nameAr,
        sector: stock.sector.nameAr,
        close,
        changePercent: stock.latestPrice.changePercent,
        signalType: 'BUY',
        indicator: 'GOLDEN_CROSS',
        indicatorLabel: 'تقاطع ذهبي',
        strength: 'قوية',
        description: `تقاطع المتوسط المتحرك 50 يوماً فوق المتوسط المتحرك 200 يوماً، وهي إشارة صعودية قوية طويلة الأمد`,
        rsi,
        macdHistogram: macdH,
        overallRating: summary.overallRating,
      });
    }

    // Death Cross
    if (summary.indicators.isDeathCross) {
      signals.push({
        symbol: stock.symbol,
        nameAr: stock.nameAr,
        sector: stock.sector.nameAr,
        close,
        changePercent: stock.latestPrice.changePercent,
        signalType: 'SELL',
        indicator: 'DEATH_CROSS',
        indicatorLabel: 'تقاطع الموت',
        strength: 'قوية',
        description: `تقاطع المتوسط المتحرك 50 يوماً تحت المتوسط المتحرك 200 يوماً، وهي إشارة هبوطية قوية طويلة الأمد`,
        rsi,
        macdHistogram: macdH,
        overallRating: summary.overallRating,
      });
    }
  }

  return signals;
}

export default function SignalsPage() {
  const [allStocks, setAllStocks] = useState<StockWithData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllStocksData(365).then(data => {
      setAllStocks(data);
      setLoading(false);
    });
  }, []);

  const signals = useMemo(() => deriveSignals(allStocks), [allStocks]);

  if (loading) return <div style={{ padding: 100, textAlign: 'center', color: 'var(--text-secondary)' }}>جاري تحميل الإشارات من السوق...</div>;

  const buySignals = signals.filter(s => s.signalType === 'BUY');
  const sellSignals = signals.filter(s => s.signalType === 'SELL');

  return (
    <div className="market-overview fade-in">
      <div className="section-title">
        <span style={{ fontSize: 24 }}>⚡</span> الإشارات الفنية الآلية
      </div>

      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24, fontFamily: 'var(--font-arabic)', lineHeight: 1.8 }}>
        إشارات مُولّدة تلقائياً بناءً على التحليل الفني لبيانات نهاية اليوم (EOD). تعتمد على مؤشرات RSI و MACD والمتوسطات المتحركة.
      </p>

      {/* إحصاءات سريعة */}
      <div className="market-summary-cards" style={{ marginBottom: 32 }}>
        <div className="summary-card">
          <div className="summary-card-label">إجمالي الإشارات</div>
          <div className="summary-card-value" style={{ color: 'var(--accent-blue)' }}>{signals.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">إشارات شراء</div>
          <div className="summary-card-value" style={{ color: 'var(--green-primary)' }}>{buySignals.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">إشارات بيع</div>
          <div className="summary-card-value" style={{ color: 'var(--red-primary)' }}>{sellSignals.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">إشارات قوية</div>
          <div className="summary-card-value" style={{ color: 'var(--text-primary)' }}>
            {signals.filter(s => s.strength === 'قوية').length}
          </div>
        </div>
      </div>

      {/* إشارات الشراء */}
      <div className="section-title" style={{ fontSize: 18, marginBottom: 16 }}>
        <span style={{ fontSize: 20 }}>🟢</span> إشارات الشراء ({buySignals.length})
      </div>

      <div style={{ marginBottom: 40 }}>
        {buySignals.length === 0 ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
            لا توجد إشارات شراء حالياً
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {buySignals.map((signal, idx) => (
              <Link href={`/stock/${signal.symbol}`} key={`buy-${idx}`} className="stock-card" style={{ borderRight: '3px solid var(--green-primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <span style={{ fontWeight: 700, color: 'var(--accent-blue)', fontSize: 15 }}>{signal.symbol}</span>
                      <span style={{ fontFamily: 'var(--font-arabic)', fontWeight: 600, fontSize: 14 }}>{signal.nameAr}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{signal.sector}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 700,
                        background: 'var(--green-light)',
                        color: 'var(--green-primary)',
                        fontFamily: 'var(--font-arabic)',
                      }}>
                        {signal.indicatorLabel}
                      </span>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontSize: 11,
                        fontWeight: 600,
                        background: signal.strength === 'قوية' ? 'rgba(8,153,129,0.25)' : 'rgba(8,153,129,0.1)',
                        color: 'var(--green-primary)',
                        fontFamily: 'var(--font-arabic)',
                      }}>
                        {signal.strength}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'var(--font-arabic)', lineHeight: 1.6 }}>
                      {signal.description}
                    </div>
                  </div>
                  <div style={{ textAlign: 'left', minWidth: 100 }}>
                    <div style={{ fontSize: 18, fontWeight: 800, direction: 'ltr' }}>{signal.close.toFixed(2)}</div>
                    <div className={`stock-change-badge ${signal.changePercent >= 0 ? 'positive' : 'negative'}`} style={{ marginTop: 4 }}>
                      {signal.changePercent >= 0 ? '+' : ''}{signal.changePercent.toFixed(2)}%
                    </div>
                    {signal.rsi && (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, direction: 'ltr' }}>
                        RSI: {signal.rsi.toFixed(1)}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* إشارات البيع */}
      <div className="section-title" style={{ fontSize: 18, marginBottom: 16 }}>
        <span style={{ fontSize: 20 }}>🔴</span> إشارات البيع ({sellSignals.length})
      </div>

      <div style={{ marginBottom: 40 }}>
        {sellSignals.length === 0 ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
            لا توجد إشارات بيع حالياً
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {sellSignals.map((signal, idx) => (
              <Link href={`/stock/${signal.symbol}`} key={`sell-${idx}`} className="stock-card" style={{ borderRight: '3px solid var(--red-primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <span style={{ fontWeight: 700, color: 'var(--accent-blue)', fontSize: 15 }}>{signal.symbol}</span>
                      <span style={{ fontFamily: 'var(--font-arabic)', fontWeight: 600, fontSize: 14 }}>{signal.nameAr}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{signal.sector}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 700,
                        background: 'var(--red-light)',
                        color: 'var(--red-primary)',
                        fontFamily: 'var(--font-arabic)',
                      }}>
                        {signal.indicatorLabel}
                      </span>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontSize: 11,
                        fontWeight: 600,
                        background: signal.strength === 'قوية' ? 'rgba(242,54,69,0.25)' : 'rgba(242,54,69,0.1)',
                        color: 'var(--red-primary)',
                        fontFamily: 'var(--font-arabic)',
                      }}>
                        {signal.strength}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'var(--font-arabic)', lineHeight: 1.6 }}>
                      {signal.description}
                    </div>
                  </div>
                  <div style={{ textAlign: 'left', minWidth: 100 }}>
                    <div style={{ fontSize: 18, fontWeight: 800, direction: 'ltr' }}>{signal.close.toFixed(2)}</div>
                    <div className={`stock-change-badge ${signal.changePercent >= 0 ? 'positive' : 'negative'}`} style={{ marginTop: 4 }}>
                      {signal.changePercent >= 0 ? '+' : ''}{signal.changePercent.toFixed(2)}%
                    </div>
                    {signal.rsi && (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, direction: 'ltr' }}>
                        RSI: {signal.rsi.toFixed(1)}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* ملاحظة */}
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        borderRadius: 12,
        padding: 20,
        fontSize: 13,
        color: 'var(--text-secondary)',
        fontFamily: 'var(--font-arabic)',
        lineHeight: 1.8,
      }}>
        ⚠️ <strong>تنبيه:</strong> هذه الإشارات مُولّدة آلياً بأغراض تعليمية وتحليلية فقط، ولا تُشكّل توصية استثمارية. يُرجى استشارة مستشار مالي مرخص قبل اتخاذ أي قرارات استثمارية.
      </div>
    </div>
  );
}
