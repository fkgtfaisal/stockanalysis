'use client';

import React from 'react';
import { TechnicalSummary } from '@/lib/indicators/technical-engine';
import TechnicalGauge from '../TechnicalGauge';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

interface TechnicalTerminalProps {
  summary: TechnicalSummary;
}

export default function TechnicalTerminal({ summary }: TechnicalTerminalProps) {
  const getRatingLabel = (rating: string) => {
    switch (rating) {
      case 'STRONG_BUY': return 'شراء قوي';
      case 'BUY': return 'شراء';
      case 'NEUTRAL': return 'محايد';
      case 'SELL': return 'بيع';
      case 'STRONG_SELL': return 'بيع قوي';
      default: return '—';
    }
  };

  const getRatingColor = (rating: string) => {
    if (rating.includes('BUY')) return 'var(--green-primary)';
    if (rating.includes('SELL')) return 'var(--red-primary)';
    return 'var(--text-secondary)';
  };

  return (
    <div className="technical-terminal-container fade-in">
      {/* Triple Gauges Section */}
      <div className="gauges-row">
        <div className="gauge-box">
          <TechnicalGauge summary={{ ...summary, overallRating: summary.oscillatorRating }} title="المتذبذبات (Oscillators)" height={160} />
          <div className="gauge-summary" style={{ color: getRatingColor(summary.oscillatorRating) }}>
            {getRatingLabel(summary.oscillatorRating)}
          </div>
        </div>
        
        <div className="gauge-box main-gauge">
          <TechnicalGauge summary={summary} title="ملخص التقييم" height={220} />
          <div className="gauge-summary large" style={{ color: getRatingColor(summary.overallRating) }}>
            {getRatingLabel(summary.overallRating)}
          </div>
        </div>

        <div className="gauge-box">
          <TechnicalGauge summary={{ ...summary, overallRating: summary.maRating }} title="المتوسطات المتحركة" height={160} />
          <div className="gauge-summary" style={{ color: getRatingColor(summary.maRating) }}>
            {getRatingLabel(summary.maRating)}
          </div>
        </div>
      </div>

      <div className="counts-strip">
        <div className="count-item buy">
          <span className="count-val">{summary.buyCount}</span>
          <span className="count-lab">شراء</span>
        </div>
        <div className="count-item neutral">
          <span className="count-val">{summary.neutralCount}</span>
          <span className="count-lab">محايد</span>
        </div>
        <div className="count-item sell">
          <span className="count-val">{summary.sellCount}</span>
          <span className="count-lab">بيع</span>
        </div>
      </div>

      {/* Main Tables Grid */}
      <div className="indicators-tables-grid">
        {/* Moving Averages Table */}
        <div className="table-card">
          <h3 className="table-title">المتوسطات المتحركة (Moving Averages)</h3>
          <table className="indicator-table">
            <thead>
              <tr>
                <th>المتوسط</th>
                <th>القيمة</th>
                <th>الإشارة</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'MA5', val: summary.indicators.sma5, eval: summary.maRating },
                { label: 'MA10', val: summary.indicators.sma10, eval: summary.maRating },
                { label: 'MA20', val: summary.indicators.sma20, eval: summary.maRating },
                { label: 'MA30', val: summary.indicators.sma30, eval: summary.maRating },
                { label: 'MA50', val: summary.indicators.sma50, eval: summary.maRating },
                { label: 'MA100', val: summary.indicators.sma100, eval: summary.maRating },
                { label: 'MA200', val: summary.indicators.sma200, eval: summary.maRating },
              ].map((ma, idx) => (
                <tr key={idx}>
                  <td className="label">{ma.label}</td>
                  <td className="value">{ma.val?.toFixed(2) || '—'}</td>
                  <td className={`signal ${ma.eval.includes('BUY') ? 'buy' : 'sell'}`}>{getRatingLabel(ma.eval)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Oscillators & Patterns Table */}
        <div className="table-card">
          <h3 className="table-title">المتذبذبات والأنماط (Indicators & Patterns)</h3>
          <table className="indicator-table">
            <thead>
              <tr>
                <th>المؤشر / النمط</th>
                <th>القيمة / التوفر</th>
                <th>الإشارة</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'RSI (14)', val: summary.indicators.rsi14, sig: summary.indicators.rsi14 ? (summary.indicators.rsi14 > 70 ? 'SELL' : summary.indicators.rsi14 < 30 ? 'BUY' : 'NEUTRAL') : 'NEUTRAL' },
                { label: 'Stochastic %K', val: summary.indicators.stochK, sig: summary.indicators.stochK ? (summary.indicators.stochK > 80 ? 'SELL' : summary.indicators.stochK < 20 ? 'BUY' : 'NEUTRAL') : 'NEUTRAL' },
                { label: 'MACD Level', val: summary.indicators.macdLine, sig: summary.indicators.macdHistogram && summary.indicators.macdHistogram > 0 ? 'BUY' : 'SELL' },
              ].map((osc, idx) => (
                <tr key={idx}>
                  <td className="label">{osc.label}</td>
                  <td className="value">{osc.val?.toFixed(2) || '—'}</td>
                  <td className={`signal ${osc.sig === 'BUY' ? 'buy' : osc.sig === 'SELL' ? 'sell' : 'neutral'}`}>
                    {getRatingLabel(osc.sig as any)}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="label">Golden Cross</td>
                <td colSpan={2} className="value" style={{ textAlign: 'center' }}>
                  {summary.indicators.isGoldenCross ? <span className="buy">فعال ✨</span> : <span style={{ opacity: 0.3 }}>غير متوفر</span>}
                </td>
              </tr>
              <tr>
                <td className="label">الأنماط الحالية</td>
                <td colSpan={2} className="value" style={{ textAlign: 'center' }}>
                  {summary.indicators.patterns.length > 0 ? (
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      {summary.indicators.patterns.map((p, i) => (
                        <span key={i} style={{ background: 'rgba(41, 98, 255, 0.2)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', color: 'var(--accent-blue)', fontWeight: 700 }}>{p}</span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ opacity: 0.3 }}>لا توجد أنماط مؤكدة</span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <style jsx>{`
        .technical-terminal-container {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 30px;
        }
        .gauges-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }
        .gauge-box {
          flex: 1;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: transform 0.2s;
        }
        .gauge-box:hover {
          transform: translateY(-4px);
          background: rgba(255, 255, 255, 0.04);
        }
        .main-gauge {
          flex: 1.5;
          border-color: var(--accent-blue);
          box-shadow: 0 0 20px rgba(41, 98, 255, 0.1);
        }
        .gauge-summary {
          font-size: 16px;
          font-weight: 800;
          margin-top: -20px;
        }
        .gauge-summary.large {
          font-size: 24px;
          margin-top: -30px;
        }

        .counts-strip {
          display: flex;
          justify-content: center;
          gap: 40px;
          padding: 12px;
          background: var(--bg-secondary);
          border-radius: 30px;
          width: fit-content;
          margin: 0 auto;
          border: 1px solid var(--border-color);
        }
        .count-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .count-val { font-weight: 800; font-size: 18px; }
        .count-lab { font-size: 12px; color: var(--text-secondary); text-transform: uppercase; }
        .buy .count-val { color: var(--green-primary); }
        .sell .count-val { color: var(--red-primary); }
        .neutral .count-val { color: var(--text-secondary); }

        .indicators-tables-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .table-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          overflow: hidden;
        }
        .table-title {
          padding: 16px 20px;
          font-size: 14px;
          font-weight: 700;
          background: rgba(255, 255, 255, 0.03);
          border-bottom: 1px solid var(--border-color);
          color: var(--text-primary);
        }
        .indicator-table {
          width: 100%;
          border-collapse: collapse;
        }
        .indicator-table th {
          text-align: right;
          padding: 10px 20px;
          font-size: 11px;
          color: var(--text-secondary);
          border-bottom: 1px solid var(--border-color);
        }
        .indicator-table td {
          padding: 12px 20px;
          font-size: 13px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .indicator-table .label { color: var(--text-secondary); }
        .indicator-table .value { text-align: left; direction: ltr; font-weight: 600; }
        .indicator-table .signal { font-weight: 700; text-align: center; }
        .signal.buy { color: var(--green-primary); }
        .signal.sell { color: var(--red-primary); }
        .signal.neutral { color: var(--text-secondary); }
        .buy { color: var(--green-primary); }
        .sell { color: var(--red-primary); }

        @media (max-width: 1024px) {
          .gauges-row { flex-direction: column; }
          .indicators-tables-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
