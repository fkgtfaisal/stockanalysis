'use client';

import { useMemo } from 'react';

interface BreadthData {
  gainers: number;
  losers: number;
  neutral: number;
  distribution: {
    bucket: string;
    count: number;
    type: 'up' | 'down' | 'neutral';
  }[];
}

interface MarketBreadthProps {
  data: BreadthData;
}

export default function MarketBreadth({ data }: MarketBreadthProps) {
  const maxCount = useMemo(() => {
    return Math.max(...data.distribution.map(d => d.count), 1);
  }, [data]);

  return (
    <div className="card breadth-card">
      <div className="card-header" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
        <h3 className="card-title" style={{ fontSize: 13 }}>توزيع حركة الأسهم (Breadth)</h3>
        <div style={{ fontSize: 11, display: 'flex', gap: 10 }}>
          <span style={{ color: 'var(--green-primary)' }}>صاعد: {data.gainers}</span>
          <span style={{ color: 'var(--red-primary)' }}>هابط: {data.losers}</span>
        </div>
      </div>
      <div className="card-body breadth-body">
        <div className="breadth-histogram">
          {data.distribution.map((d, i) => (
            <div key={i} className="histogram-bar-wrapper">
              <div 
                className={`histogram-bar ${d.type}`} 
                style={{ 
                  height: `${(d.count / maxCount) * 100}%`,
                  transition: 'height 1s ease-out'
                }}
              >
                <span className="bar-tooltip">{d.count} شركة</span>
              </div>
              <span className="histogram-label">{d.bucket}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
