'use client';

import Link from 'next/link';
import { getLocalizedStockName } from '@/lib/utils/localization';
import type { StockWithData } from '@/lib/data/seed-data';

interface MoversListProps {
  title: string;
  icon: string;
  stocks: StockWithData[];
}

function formatNumber(num: number): string {
  if (Math.abs(num) >= 1e6) return (num / 1e6).toFixed(1) + 'M';
  if (Math.abs(num) >= 1e3) return (num / 1e3).toFixed(1) + 'K';
  return num.toString();
}

function Sparkline({ data, positive }: { data: number[]; positive: boolean }) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 48;
  const h = 18;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  });
  const color = positive ? '#089981' : '#f23645';

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function MoversList({ title, icon, stocks }: MoversListProps) {
  return (
    <div className="card mover-card">
      <div className="card-header" style={{ padding: '12px 16px', backgroundColor: 'var(--bg-secondary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>{icon}</span>
          <h3 className="card-title" style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{title}</h3>
        </div>
        <Link href="/screener" className="view-all-link">المزيد</Link>
      </div>
      <div className="mover-list-body">
        {stocks.map((stock) => {
          const isPositive = (stock.latestPrice?.changePercent || 0) >= 0;
          const last15 = stock.dailyPrices.slice(-15).map(p => p.close);
          
          const displayNameAr = getLocalizedStockName(stock.symbol, stock.nameAr);

          return (
            <Link key={stock.id} href={`/stock/${stock.symbol}`} className="mover-item">
              <div className="mover-item-main">
                <div className="mover-item-symbol">{stock.symbol}</div>
                <div className="mover-item-name">{displayNameAr}</div>
              </div>
              <div className="mover-item-chart">
                <Sparkline data={last15} positive={isPositive} />
              </div>
              <div className="mover-item-stats">
                <div className="mover-item-price">{stock.latestPrice?.close?.toFixed(2) || '—'}</div>
                <div className={`mover-item-change ${isPositive ? 'positive' : 'negative'}`}>
                  {isPositive ? '+' : ''}{stock.latestPrice?.changePercent?.toFixed(2) || '0.00'}%
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
