'use client';

import React from 'react';
import type { TechnicalSummary, PerformanceStats } from '@/lib/indicators/technical-engine';

interface TechnicalDetailsProps {
  summary: TechnicalSummary;
  performance: PerformanceStats;
}

export default function TechnicalDetails({ summary, performance }: TechnicalDetailsProps) {
  const { indicators } = summary;

  const oscillators = [
    { name: 'RSI (14)', value: indicators.rsi14, action: summary.oscillatorRating },
    { name: 'MACD Level', value: indicators.macdLine, action: summary.oscillatorRating },
    { name: 'MACD Signal', value: indicators.macdSignal, action: 'NEUTRAL' }
  ];

  const movingAverages = [
    { name: 'SMA (5)', value: indicators.sma5, type: 'Simple' },
    { name: 'SMA (10)', value: indicators.sma10, type: 'Simple' },
    { name: 'SMA (20)', value: indicators.sma20, type: 'Simple' },
    { name: 'SMA (50)', value: indicators.sma50, type: 'Simple' },
    { name: 'SMA (100)', value: indicators.sma100, type: 'Simple' },
    { name: 'SMA (200)', value: indicators.sma200, type: 'Simple' },
    { name: 'EMA (5)', value: indicators.ema5, type: 'Exponential' },
    { name: 'EMA (10)', value: indicators.ema10, type: 'Exponential' },
    { name: 'EMA (20)', value: indicators.ema20, type: 'Exponential' },
    { name: 'EMA (50)', value: indicators.ema50, type: 'Exponential' },
    { name: 'EMA (100)', value: indicators.ema100, type: 'Exponential' },
    { name: 'EMA (200)', value: indicators.ema200, type: 'Exponential' },
  ];

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'STRONG_BUY': return 'شراء قوي';
      case 'BUY': return 'شراء';
      case 'SELL': return 'بيع';
      case 'STRONG_SELL': return 'بيع قوي';
      default: return 'محايد';
    }
  };

  const getActionClass = (action: string) => {
    if (action.includes('BUY')) return 'text-green';
    if (action.includes('SELL')) return 'text-red';
    return 'text-neutral';
  };

  return (
    <div className="technical-details-container">
      {/* Performance Section */}
      <div className="detail-section">
        <h3 className="detail-title">الأداء الفني</h3>
        <div className="performance-grid">
          {Object.entries(performance).map(([period, value]) => (
            <div key={period} className="performance-item">
              <span className="period">{period}</span>
              <span className={`value ${(value || 0) >= 0 ? 'positive' : 'negative'}`}>
                {(value || 0) > 0 ? '+' : ''}{value}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="tables-grid">
        {/* Oscillators Table */}
        <div className="detail-section">
          <h3 className="detail-title">المذبذبات (Oscillators)</h3>
          <table className="details-table">
            <thead>
              <tr>
                <th>المؤشر</th>
                <th>القيمة</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {oscillators.map((osc, idx) => (
                <tr key={idx}>
                  <td>{osc.name}</td>
                  <td className="ltr">{osc.value?.toFixed(2) || '—'}</td>
                  <td className={getActionClass(osc.action)}>{getActionLabel(osc.action)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Moving Averages Table */}
        <div className="detail-section">
          <h3 className="detail-title">المتوسطات المتحركة</h3>
          <div className="table-scroll">
            <table className="details-table">
              <thead>
                <tr>
                  <th>الفترة</th>
                  <th>القيمة</th>
                  <th>النوع</th>
                </tr>
              </thead>
              <tbody>
                {movingAverages.map((ma, idx) => (
                  <tr key={idx}>
                    <td>{ma.name}</td>
                    <td className="ltr">{ma.value?.toFixed(2) || '—'}</td>
                    <td className="text-secondary">{ma.type === 'Simple' ? 'بسيط' : 'أسّي'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style jsx>{`
        .technical-details-container {
          display: flex;
          flex-direction: column;
          gap: 30px;
          margin-top: 20px;
        }
        .detail-section {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 24px;
        }
        .detail-title {
          font-size: 16px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .performance-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 16px;
        }
        .performance-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 12px;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }
        .period {
          font-size: 12px;
          color: var(--text-secondary);
          font-weight: 600;
        }
        .value {
          font-size: 16px;
          font-weight: 800;
        }
        .value.positive { color: var(--green-primary); }
        .value.negative { color: var(--red-primary); }
        
        .tables-grid {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 20px;
        }
        @media (max-width: 900px) {
          .tables-grid { grid-template-columns: 1fr; }
        }
        
        .details-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }
        .details-table th {
          text-align: right;
          padding: 12px;
          color: var(--text-secondary);
          border-bottom: 1px solid var(--border-color);
          font-weight: 600;
        }
        .details-table td {
          padding: 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .ltr { direction: ltr; text-align: left; }
        .text-green { color: var(--green-primary); font-weight: 700; }
        .text-red { color: var(--red-primary); font-weight: 700; }
        .text-neutral { color: var(--text-secondary); }
        .text-secondary { color: var(--text-secondary); font-size: 12px; }
        
        .table-scroll {
          max-height: 400px;
          overflow-y: auto;
        }
        .table-scroll::-webkit-scrollbar { width: 4px; }
        .table-scroll::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 4px; }
      `}</style>
    </div>
  );
}
