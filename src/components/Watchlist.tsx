'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import type { StockWithData } from '@/lib/data/seed-data';
import { usePricePulse } from '@/context/PriceContext';
import { Plus, Grid, LayoutGrid, X, Search, Loader2 } from 'lucide-react';
import { getLocalizedStockName, getLocalizedSectorName } from '@/lib/utils/localization';
import { ALL_SAUDI_STOCKS } from '@/lib/data/market-list';
import { addStockAndFetchData } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface WatchlistProps {
  title: string;
  stocks: StockWithData[];
}

export default function Watchlist({ title, stocks }: WatchlistProps) {
  const router = useRouter();
  const { pulses, basePrices, lastTick } = usePricePulse();
  const [activeTicks, setActiveTicks] = useState<Record<string, 'up' | 'down' | null>>({});
  
  // حالات التحكم الجديدة
  const [isCompact, setIsCompact] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredLocalStocks, setFilteredLocalStocks] = useState<StockWithData[]>(stocks);

  // تتبع النبضات لتفعيل الانيميشن في الجدول
  useEffect(() => {
    const newTicks: Record<string, 'up' | 'down' | null> = {};
    Object.entries(pulses).forEach(([sym, val]) => {
      newTicks[sym] = val > 0 ? 'up' : 'down';
    });
    setActiveTicks(newTicks);

    const timeout = setTimeout(() => setActiveTicks({}), 1000);
    return () => clearTimeout(timeout);
  }, [lastTick, pulses]);

  // فلترة قائمة الأسهم المحلية أو البحث الشامل عند الإضافة
  const marketSearchResults = useMemo(() => {
    if (!isAdding) return [];
    
    const existingSymbols = stocks.map(s => s.symbol);
    const availableStocks = ALL_SAUDI_STOCKS.filter(s => !existingSymbols.includes(s.symbol));

    if (searchQuery.trim() === '') {
      // إظهار أهم الأسهم كنموزج أولي عند البداية
      return availableStocks.slice(0, 10);
    }

    const q = searchQuery.toLowerCase();
    return availableStocks.filter(s => 
      s.symbol.includes(q) || s.nameEn.toLowerCase().includes(q) || s.nameAr.includes(q)
    ).slice(0, 8); 
  }, [isAdding, searchQuery, stocks]);

  useEffect(() => {
    if (!isAdding) {
      if (searchQuery.trim() === '') {
        setFilteredLocalStocks(stocks);
      } else {
        const q = searchQuery.toLowerCase();
        setFilteredLocalStocks(stocks.filter(s => 
          s.symbol.includes(q) || s.nameAr.includes(q)
        ));
      }
    }
  }, [searchQuery, stocks, isAdding]);

  const handleAddStock = async (item: any) => {
    setIsProcessing(true);
    try {
      const res = await addStockAndFetchData({
        symbol: item.symbol,
        nameAr: item.nameAr,
        nameEn: item.nameEn
      });
      if (res.success) {
        toast.success(`تم إضافة ${item.nameAr} بنجاح`);
        setIsAdding(false);
        setSearchQuery('');
        router.refresh(); // إعادة تحميل البيانات لظهور السهم الجديد
      } else {
        toast.error(`خطأ: ${res.error || 'فشل إضافة السهم'}`);
      }
    } catch (error) {
      toast.error('حدث خطأ في الاتصال بالخادم');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="tv-watchlist-container">
      {/* Header matching TV exactly */}
      <div className="tv-watchlist-header">
        {!isAdding ? (
          <>
            <div className="tv-watchlist-title">
              <LayoutGrid size={12} />
              {title}
            </div>
            <div style={{ display: 'flex', gap: 12, color: 'var(--text-muted)' }}>
              <span title="إضافة سهم" onClick={() => setIsAdding(true)} style={{ cursor: 'pointer', display: 'flex' }}>
                <Plus size={16} />
              </span>
              <span title="تغيير وضع العرض" onClick={() => setIsCompact(!isCompact)} style={{ cursor: 'pointer', display: 'flex', color: isCompact ? 'var(--accent-blue)' : 'inherit' }}>
                <Grid size={16} />
              </span>
            </div>
          </>
        ) : (
          <div style={{ position: 'relative', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
              <Search size={14} style={{ color: 'var(--text-muted)' }} />
              <input 
                autoFocus
                className="search-input"
                style={{ flex: 1, padding: '4px 8px', fontSize: 13, background: 'var(--bg-tertiary)', border: '1px solid var(--accent-blue)', borderRadius: '4px', color: '#fff' }}
                placeholder="ابحث عن سهم سعودي..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {isProcessing && <Loader2 size={14} className="animate-spin text-accent-blue" />}
              <X 
                size={16} 
                style={{ cursor: 'pointer' }} 
                onClick={() => { setIsAdding(false); setSearchQuery(''); }} 
              />
            </div>
            
            {/* Search Results Overlay */}
            {marketSearchResults.length > 0 && (
              <div className="search-results-overlay">
                <div className="sr-header" style={{ padding: '8px 12px', fontSize: 10, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)', fontWeight: 800 }}>
                  {searchQuery.trim() === '' ? 'أسهم مقترحة للإضافة' : 'نتائج البحث'}
                </div>
                {marketSearchResults.map(s => (
                  <div key={s.symbol} className="search-result-item" onClick={() => handleAddStock(s)}>
                    <div className="sr-name" style={{ flex: 1 }}>{s.nameAr}</div>
                    <div className="sr-symbol" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.symbol}</div>
                    <Plus size={12} style={{ opacity: 0.5, marginRight: 8 }} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ overflowY: 'auto', flex: 1 }}>
        <table className="tv-watchlist-table">
          <thead>
            <tr>
              {/* Header Columns */}
              <th style={{ textAlign: 'right', paddingRight: 16, width: '40px' }}>شعار</th>
              <th style={{ textAlign: 'right', width: '70px' }}>الرمز</th>
              <th style={{ textAlign: 'right', minWidth: '150px' }}>الاسم</th>
              <th style={{ textAlign: 'left', width: '80px' }}>آخر سعر</th>
              <th style={{ textAlign: 'left', width: '70px' }}>تغيير</th>
              <th style={{ textAlign: 'left', width: '70px' }}>تغير %</th>
            </tr>
          </thead>
          <tbody>
            {filteredLocalStocks.map((s) => {
              const liveData = basePrices[s.symbol];
              const pulseOffset = pulses[s.symbol] || 0;
              
              const basePrice = liveData ? liveData.price : (s.latestPrice?.close || 0);
              const livePrice = basePrice * (1 + pulseOffset);
              
              const changeRaw = liveData ? liveData.change : (s.latestPrice?.changeAmount || 0);
              const change = isNaN(changeRaw) ? 0 : changeRaw;

              const changePercentRaw = liveData ? liveData.changePercent : (s.latestPrice?.changePercent || 0);
              const changePercent = isNaN(changePercentRaw) ? 0 : changePercentRaw;
              
              const isPos = changePercent >= 0;
              const tickClass = activeTicks[s.symbol] ? `tick-${activeTicks[s.symbol]}` : '';

              // Force Arabic Name from master list to avoid DB inconsistencies
              const displayNameAr = getLocalizedStockName(s.symbol, s.nameAr);

              const logoColor = s.symbol === '2222' ? '#00A3E0' : 
                                s.symbol === '1120' ? '#2962FF' : 
                                s.symbol === '2010' ? '#005DAB' : 
                                `hsl(${(parseInt(s.symbol) * 137) % 360}, 60%, 50%)`;

              return (
                <tr key={s.id} className="tv-watchlist-row">
                  {/* Logo Column */}
                  <td className="tv-watchlist-cell" style={{ paddingRight: 16 }}>
                    <div className="tv-stock-logo" style={{ background: logoColor, width: 24, height: 24, fontSize: 11 }}>
                      {s.symbol === '2222' ? 'أ' : displayNameAr.charAt(0)}
                    </div>
                  </td>
                  
                  {/* Symbol Column */}
                  <td className="tv-watchlist-cell" style={{ color: 'var(--accent-blue)', fontWeight: 800 }}>
                    {s.symbol}
                  </td>

                  {/* Name Column */}
                  <td className="tv-watchlist-cell">
                    <Link href={`/stock/${s.symbol}`} style={{ textDecoration: 'none', color: '#fff', fontWeight: 700 }}>
                      <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '220px' }}>
                        {displayNameAr}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                        {s.sector.nameAr}
                      </div>
                    </Link>
                  </td>

                  {/* Price Cells - Align Left to keep table balanced */}
                  <td className={`tv-watchlist-cell tv-price-cell ${tickClass}`} style={{ textAlign: 'left', fontFamily: 'var(--font-primary)' }}>
                    {livePrice.toFixed(2)}
                  </td>
                  <td className={`tv-watchlist-cell tv-change-cell ${isPos ? 'positive' : 'negative'}`} style={{ textAlign: 'left' }}>
                    {change > 0 ? '+' : ''}{change.toFixed(2)}
                  </td>
                  <td className={`tv-watchlist-cell tv-change-pct-cell ${isPos ? 'positive' : 'negative'}`} style={{ textAlign: 'left' }}>
                    {changePercent.toFixed(2)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer Info Tool matching TV */}
      <div style={{ 
        padding: '12px 16px', 
        borderTop: '1px solid var(--border-color)', 
        background: 'var(--bg-secondary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ background: 'var(--accent-blue)', color: '#fff', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900 }}>
            {stocks[0]?.nameAr.charAt(0) || 'س'}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800 }}>{stocks[0]?.nameAr || 'سهم'}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{stocks[0]?.symbol || '—'} • تـداول</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Grid size={16} style={{ color: 'var(--text-muted)' }} />
          <Plus 
            size={16} 
            style={{ color: 'var(--text-muted)', cursor: 'pointer' }} 
            onClick={() => setIsAdding(true)} 
          />
        </div>
      </div>
    </div>
  );
}
