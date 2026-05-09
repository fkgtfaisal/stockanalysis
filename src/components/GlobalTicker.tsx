'use client';

import { useState, useEffect } from 'react';
import { fetchAllStocksData, fetchTASIData } from '@/lib/actions';
import TickerTape from './home/TickerTape';

export default function GlobalTicker() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchAllStocksData(7),
      fetchTASIData(7)
    ]).then(([stocks, tasi]) => {
      // إعداد البيانات للشريط
      const items = [];

      // 1. تاسي
      if (tasi.length > 0) {
        const latest = tasi[tasi.length - 1];
        const prev = tasi[tasi.length - 2] || latest;
        items.push({
          symbol: 'TASI',
          name: 'تاسي',
          price: Math.round(latest.close),
          change: latest.close - prev.close,
          changePercent: prev.close !== 0 ? ((latest.close - prev.close) / prev.close) * 100 : 0,
          sparkline: tasi.map(p => p.close)
        });
      }

      // 2. النفط (Mocked for Demo as per proposal)
      items.push({
        symbol: 'BRENT',
        name: 'نفط برنت',
        price: 82.45,
        change: 0.85,
        changePercent: 1.04,
        sparkline: [81, 80.5, 81.2, 81.8, 82, 82.45]
      });

      // 3. الذهب (Mocked for Demo)
      items.push({
        symbol: 'GOLD',
        name: 'الذهب',
        price: 2155.20,
        change: -12.30,
        changePercent: -0.57,
        sparkline: [2170, 2165, 2168, 2160, 2158, 2155.20]
      });

      // 4. أهم الأسهم
      const topStocks = stocks.slice(0, 5);
      topStocks.forEach(s => {
        if (s.latestPrice) {
          items.push({
            symbol: s.symbol,
            name: s.nameAr,
            price: s.latestPrice.close,
            change: s.latestPrice.changeAmount,
            changePercent: s.latestPrice.changePercent,
            sparkline: [s.latestPrice.low, s.latestPrice.high, s.latestPrice.close] // Simple trend
          });
        }
      });

      setData(items);
      setLoading(false);
    });
  }, []);

  if (loading || data.length === 0) return <div style={{ height: 40, background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}></div>;

  return <TickerTape items={data} />;
}
