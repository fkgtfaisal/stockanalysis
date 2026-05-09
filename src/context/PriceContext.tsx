'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { fetchLiveMarketData } from '@/lib/actions';

interface PricePulse {
  [symbol: string]: number; // Offset percentage (e.g. 0.001 for 0.1%)
}

interface MarketData {
  [symbol: string]: { price: number; change: number; changePercent: number };
}

interface PriceContextType {
  pulses: PricePulse;
  basePrices: MarketData;
  lastTick: number; // Timestamp of last local pulse
  lastSync: number; // Timestamp of last real-time sync
}

const PriceContext = createContext<PriceContextType>({ pulses: {}, basePrices: {}, lastTick: 0, lastSync: 0 });

export function PriceProvider({ children }: { children: ReactNode }) {
  const [pulses, setPulses] = useState<PricePulse>({});
  const [basePrices, setBasePrices] = useState<MarketData>({});
  const [lastTick, setLastTick] = useState<number>(0);
  const [lastSync, setLastSync] = useState<number>(0);

  // 1. مزامنة البيانات الحقيقية من ياهو فاينانس كل 5 دقائق
  const syncRealData = async () => {
    try {
      const data = await fetchLiveMarketData();
      if (Object.keys(data).length > 0) {
        setBasePrices(data);
        setLastSync(Date.now());
        console.log('Market Data Synced from Yahoo Finance');
      }
    } catch (err) {
      console.error('Price Sync Failed:', err);
    }
  };

  useEffect(() => {
    syncRealData(); // أول جلب عند التشغيل
    const syncInterval = setInterval(syncRealData, 5 * 60 * 1000); // كل 5 دقائق
    return () => clearInterval(syncInterval);
  }, []);

  // 2. محاكاة "النبض" المحلي للتذبذب الصغير جداً (Visual Feedback)
  useEffect(() => {
    const interval = setInterval(() => {
      // جلب الرموز ديناميكياً من البيانات المحملة أو المستوردة
      import('@/lib/data/seed-data').then(({ STOCKS }) => {
        const symbols = [...STOCKS.map(s => s.symbol), 'TASI'];
        const newPulses: PricePulse = {};
        
        symbols.forEach(sym => {
          if (Math.random() > 0.4) {
            newPulses[sym] = (Math.random() - 0.5) * 0.0012; // تذبذب 0.12% لزيادة الحيوية
          }
        });

        setPulses(newPulses);
        setLastTick(Date.now());
      });
    }, 3500); // تحديث أسرع قليلاً لمحاكاة الـ Tick الحقيقي

    return () => clearInterval(interval);
  }, []);

  return (
    <PriceContext.Provider value={{ pulses, basePrices, lastTick, lastSync }}>
      {children}
    </PriceContext.Provider>
  );
}

export function usePricePulse() {
  return useContext(PriceContext);
}
