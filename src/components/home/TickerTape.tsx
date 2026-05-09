'use client';

import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePricePulse } from '@/context/PriceContext';

interface TickerItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  sparkline: number[]; 
}

interface TickerTapeProps {
  items: TickerItem[];
}

export default function TickerTape({ items }: TickerTapeProps) {
  const { pulses, basePrices, lastTick } = usePricePulse();
  const [activeTicks, setActiveTicks] = useState<Record<string, 'up' | 'down' | null>>({});

  // تتبع النبضات لتفعيل الانيميشن
  useEffect(() => {
    const newTicks: Record<string, 'up' | 'down' | null> = {};
    Object.entries(pulses).forEach(([sym, val]) => {
      newTicks[sym] = val > 0 ? 'up' : 'down';
    });
    setActiveTicks(newTicks);

    // إزالة الصف بعد ثانية واحدة
    const timeout = setTimeout(() => setActiveTicks({}), 1500);
    return () => clearTimeout(timeout);
  }, [lastTick, pulses]);

  // تكرار العناصر لضمان استمرارية الحركة (Infinite Loop)
  const repeatedItems = useMemo(() => [...items, ...items, ...items], [items]);

  const renderSparkline = (data: number[]) => {
    if (!data || data.length === 0) return null;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const width = 60;
    const height = 20;
    
    const points = data.map((val, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * height;
      return `${x},${y}`;
    }).join(' ');

    const isPositive = data[data.length - 1] >= data[0];

    return (
      <svg width={width} height={height} className="ticker-sparkline">
        <polyline
          fill="none"
          stroke={isPositive ? '#089981' : '#f23645'}
          strokeWidth="1.5"
          points={points}
        />
      </svg>
    );
  };

  return (
    <div className="ticker-tape-container glass-card" style={{ borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderRadius: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(20, 22, 26, 0.4)', borderBottom: '1px solid var(--border-color)', height: 26, padding: '0 12px', backdropFilter: 'blur(8px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 10, color: 'var(--text-muted)' }}>
          <div className="pulse-dot active" style={{ width: 6, height: 6 }}></div>
          <span>سوق الأسهم السعودي &middot; مباشر (Yahoo Finance)</span>
        </div>
      </div>
      <div className="ticker-tape-scroll">
        {repeatedItems.map((item, i) => {
          const isStock = /^\d{4}$/.test(item.symbol) || item.symbol === 'TASI';
          
          // نستخدم السعر القادم من ياهو فاينانس إذا كان متوفراً، وإلا السعر الافتراضي
          const syncedData = basePrices[item.symbol];
          const currentBasePrice = syncedData ? syncedData.price : item.price;
          const currentChangePercent = syncedData ? syncedData.changePercent : item.changePercent;
          
          const pulseOffset = pulses[item.symbol] || 0;
          const livePrice = currentBasePrice * (1 + pulseOffset);
          const tickType = activeTicks[item.symbol];

          const Content = (
            <div className={`ticker-tape-item ${tickType === 'up' ? 'tick-up' : tickType === 'down' ? 'tick-down' : ''}`} style={{ cursor: isStock ? 'pointer' : 'default' }}>
              <span className="ticker-item-symbol">{item.symbol}</span>
              <span className="ticker-item-price">
                {livePrice.toLocaleString(undefined, { minimumFractionDigits: isStock ? 2 : 2, maximumFractionDigits: 2 })}
              </span>
              <span className={`ticker-item-change ${currentChangePercent >= 0 ? 'positive' : 'negative'}`}>
                {currentChangePercent >= 0 ? '▲' : '▼'}{' '}
                {isNaN(currentChangePercent) ? '0.00' : Math.abs(currentChangePercent).toFixed(2)}%
              </span>
              {renderSparkline(item.sparkline)}
            </div>
          );

          if (isStock && item.symbol !== 'TASI') {
            return (
              <Link key={`${item.symbol}-${i}`} href={`/stock/${item.symbol}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                {Content}
              </Link>
            );
          }

          return <div key={`${item.symbol}-${i}`}>{Content}</div>;
        })}
      </div>
    </div>
  );
}
