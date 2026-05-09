'use client';

import { useState, useEffect, useMemo } from 'react';
import { fetchAllStocksData, fetchTASIData } from '@/lib/actions';
import type { StockWithData, DailyPrice } from '@/lib/data/seed-data';
import Link from 'next/link';
import TrendingChart from '@/components/home/TrendingChart';
import MoversList from '@/components/home/MoversList';
import MarketSentiment from '@/components/home/MarketSentiment';
import SectorHeatmap from '@/components/home/SectorHeatmap';
import EventsCalendar from '@/components/home/EventsCalendar';
import MarketBreadth from '@/components/home/MarketBreadth';
import TrendMatrix from '@/components/home/TrendMatrix';
import MarketNews from '@/components/home/MarketNews';
import { Zap } from 'lucide-react';

export default function HomePage() {
  const [allStocks, setAllStocks] = useState<StockWithData[]>([]);
  const [tasiData, setTasiData] = useState<DailyPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    Promise.all([fetchAllStocksData(365), fetchTASIData(365)]).then(([stocks, tasi]) => {
      setAllStocks(stocks);
      setTasiData(tasi);
      setLoading(false);
    });
  }, []);

  // التحليل والبيانات
  const tasiLatest = tasiData[tasiData.length - 1];
  const tasiPrev = tasiData[tasiData.length - 2];
  const tasiChange = tasiLatest ? tasiLatest.close - tasiPrev.close : 0;
  const tasiChangePercent = tasiPrev ? (tasiChange / tasiPrev.close) * 100 : 0;

  const tasiChartData = useMemo(() => 
    tasiData.map(p => ({ time: p.date, value: p.close })), 
  [tasiData]);

  // تصفية الأسهم حسب التبويب النشط
  const filteredStocks = useMemo(() => {
    if (activeTab === 'overview' || activeTab === 'stocks') return allStocks;
    if (activeTab === 'reits') return allStocks.filter(s => s.sector.code === 'REITS');
    return [];
  }, [activeTab, allStocks]);

  // حساب نبض السوق (Sentiment) بناءً على التصفية الحالية
  const sentimentScore = useMemo(() => {
    const targetStocks = activeTab === 'overview' ? allStocks : filteredStocks;
    if (targetStocks.length === 0) return 50;
    const gainersCount = targetStocks.filter(s => (s.latestPrice?.changePercent || 0) > 0).length;
    return Math.round((gainersCount / targetStocks.length) * 100);
  }, [activeTab, allStocks, filteredStocks]);

  // حساب أداء القطاعات
  const sectorPerformance = useMemo(() => {
    const groups: Record<string, { totalChange: number; count: number }> = {};
    allStocks.forEach(s => {
      const name = s.sector.nameAr;
      const change = s.latestPrice?.changePercent || 0;
      if (!groups[name]) groups[name] = { totalChange: 0, count: 0 };
      groups[name].totalChange += change;
      groups[name].count += 1;
    });
    return Object.entries(groups).map(([name, data]) => ({
      id: name,
      name,
      change: data.totalChange / data.count,
    })).sort((a, b) => b.change - a.change);
  }, [allStocks]);

  // حساب اتساع السوق (Breadth)
  const breadthData = useMemo(() => {
    const targetStocks = activeTab === 'overview' ? allStocks : filteredStocks;
    const buckets = [
      { label: '-10%+', min: -100, max: -10, type: 'down' },
      { label: '-5%', min: -10, max: -5, type: 'down' },
      { label: '-2%', min: -5, max: -2, type: 'down' },
      { label: '-0%', min: -2, max: 0, type: 'down' },
      { label: '0%', min: 0, max: 2, type: 'up' },
      { label: '+2%', min: 2, max: 5, type: 'up' },
      { label: '+5%', min: 5, max: 10, type: 'up' },
      { label: '+10%', min: 10, max: 100, type: 'up' },
    ];

    const gainers = targetStocks.filter(s => (s.latestPrice?.changePercent || 0) > 0).length;
    const losers = targetStocks.filter(s => (s.latestPrice?.changePercent || 0) < 0).length;

    const distribution = buckets.map(b => ({
      bucket: b.label,
      count: targetStocks.filter(s => {
        const cp = s.latestPrice?.changePercent || 0;
        return cp >= b.min && cp < b.max;
      }).length,
      type: b.type as 'up' | 'down' | 'neutral'
    }));

    return { gainers, losers, neutral: targetStocks.length - gainers - losers, distribution };
  }, [activeTab, allStocks, filteredStocks]);

  // تصنيف الأسهم للمحركات (Movers)
  const sortedByChange = useMemo(() => [...filteredStocks]
    .filter(s => s.latestPrice)
    .sort((a, b) => (b.latestPrice!.changePercent) - (a.latestPrice!.changePercent)), [filteredStocks]);

  const gainers = sortedByChange.slice(0, 5);
  const losers = [...sortedByChange].reverse().slice(0, 5);
  
  const mostActive = useMemo(() => [...filteredStocks]
    .filter(s => s.latestPrice)
    .sort((a, b) => (b.latestPrice!.volume) - (a.latestPrice!.volume)).slice(0, 5), [filteredStocks]);

  const volatile = useMemo(() => [...filteredStocks]
    .filter(s => s.latestPrice)
    .sort((a, b) => {
      const rangeA = (b.latestPrice!.high - b.latestPrice!.low) / b.latestPrice!.low;
      const rangeB = b.latestPrice ? (b.latestPrice.high - b.latestPrice.low) / b.latestPrice.low : 0;
      const rangeAVal = a.latestPrice ? (a.latestPrice.high - a.latestPrice.low) / a.latestPrice.low : 0;
      return rangeB - rangeAVal;
    }).slice(0, 5), [filteredStocks]);

  // الأسهم القيادية للجانب (Sidebar)
  const leaders = allStocks.filter(s => 
    ['2222', '1120', '7010', '1180', '2010'].includes(s.symbol)
  ).sort((a, b) => (b.latestPrice?.volume || 0) - (a.latestPrice?.volume || 0));

  const matrixStocks = useMemo(() => {
    return leaders.map((s, i) => ({
      symbol: s.symbol,
      name: s.nameAr,
      h1: (i % 3 === 0 ? 'bull' : i % 3 === 1 ? 'bear' : 'neutral') as any,
      h4: (i % 2 === 0 ? 'bull' : 'bear') as any,
      d1: (s.latestPrice?.changePercent || 0) > 0 ? 'bull' : 'bear' as any
    }));
  }, [leaders]);

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyItems: 'center', backgroundColor: 'var(--bg-primary)', color: 'var(--text-secondary)' }}>
      <div style={{ margin: '0 auto', textAlign: 'center' }}>جاري تحميل السوق السعودي...</div>
    </div>
  );

  return (
    <div className="dashboard-container fade-in">
      {/* ===== التبويبات العلوية (Tabs) ===== */}
      <div className="tabs" style={{ marginBottom: 20, display: 'flex', gap: '10px' }}>
        <button className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>نظرة عامة</button>
        <button className={`tab ${activeTab === 'stocks' ? 'active' : ''}`} onClick={() => setActiveTab('stocks')}>الأسهم السعودية</button>
        <button className={`tab ${activeTab === 'reits' ? 'active' : ''}`} onClick={() => setActiveTab('reits')}>الصناديق العقارية (REITs)</button>
        <button className={`tab ${activeTab === 'nomu' ? 'active' : ''}`} onClick={() => setActiveTab('nomu')}>
          السوق الموازي (Nomu)
          <span className="coming-soon-badge" style={{ fontSize: '8px', padding: '2px 4px', background: 'var(--accent-blue)', color: 'white', borderRadius: '4px', marginRight: '6px' }}>قريباً</span>
        </button>
      </div>

      {activeTab === 'nomu' ? (
        <div className="card glass-card p-20 text-center flex flex-col items-center justify-center min-h-[500px]">
          <div className="p-8 bg-[rgba(41,98,255,0.1)] rounded-3xl mb-8">
            <Zap size={80} className="text-[var(--accent-blue)]" />
          </div>
          <h2 className="text-4xl font-bold mb-6 font-arabic">السوق الموازي (نمو) - قريباً</h2>
          <p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto leading-relaxed">
            نحن نعمل حالياً على دمج بيانات الشركات المدرجة في السوق الموازي وتوفير أدوات التحليل الخاصة بها. كن مستعداً للإطلاق قريباً لمتابعة الفرص في السوق الواعد.
          </p>
          <div className="mt-10 flex gap-4">
            <button className="btn-primary px-8 py-3">أعلمني عند الإطلاق</button>
            <button className="px-8 py-3 bg-[var(--bg-tertiary)] rounded-xl" onClick={() => setActiveTab('overview')}>العودة للرئيسية</button>
          </div>
        </div>
      ) : (
        <>
          {/* ===== القسم الرئيسي (Hero) ===== */}
          <section className="dashboard-hero">
            <TrendingChart 
              data={tasiChartData} 
              title="مؤشر تاسي (TASI)" 
              change={tasiChange} 
              changePercent={tasiChangePercent}
            />
            
            <div className="hero-sidebar-stack">
              <MarketSentiment score={sentimentScore} />
              <MarketNews />
              
              <div className="card glass-card hero-sidebar-card">
                <div className="card-header" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
                  <h3 className="card-title" style={{ fontSize: 13 }}>الأسهم القيادية</h3>
                </div>
                <div className="mover-list-body">
                  {leaders.map(s => (
                    <Link key={s.id} href={`/stock/${s.symbol}`} className="mover-item">
                      <div className="mover-item-main">
                        <div className="mover-item-symbol">{s.symbol}</div>
                        <div className="mover-item-name">{s.nameAr}</div>
                      </div>
                      <div className="mover-item-stats">
                        <div className="mover-item-price">{s.latestPrice?.close.toFixed(2)}</div>
                        <div className={`mover-item-change ${(s.latestPrice?.changePercent || 0) >= 0 ? 'positive' : 'negative'}`}>
                          {(s.latestPrice?.changePercent || 0) >= 0 ? '+' : ''}{s.latestPrice?.changePercent.toFixed(2)}%
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ===== شبكة المحركات (Movers Grid) ===== */}
          <section className="dashboard-movers-grid">
            <MoversList title="الأكثر ارتفاعاً" icon="📈" stocks={gainers} />
            <MoversList title="الأكثر انخفاضاً" icon="📉" stocks={losers} />
            <MoversList title="الأكثر نشاطاً (حجم)" icon="🔥" stocks={mostActive} />
            <MoversList title="الأكثر تذبذباً" icon="⚡" stocks={volatile} />
          </section>

          {/* ===== الشبكة الثانوية (Advanced Views) ===== */}
          <section className="dashboard-secondary-grid">
            <SectorHeatmap sectors={sectorPerformance} />
            <EventsCalendar />
          </section>

          {/* ===== الشبكة الثالثة (Technical Views) ===== */}
          <section className="dashboard-v3-grid">
            <div className="card glass-card"><MarketBreadth data={breadthData} /></div>
            <div className="card glass-card"><TrendMatrix stocks={matrixStocks} /></div>
          </section>

          {/* ===== قسم أفكار التداول (Trading Ideas) ===== */}
          <section className="ideas-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="section-title" style={{ marginBottom: 0 }}>أفكار التداول والتحليل الفني</h2>
              <Link href="/signals" className="view-all-link">مشاهدة جميع الإشارات</Link>
            </div>
            
            <div className="ideas-scroll-container">
              {(activeTab === 'overview' ? allStocks : filteredStocks).slice(0, 8).map((stock, i) => {
                const isGainer = (stock.latestPrice?.changePercent || 0) > 0;
                return (
                  <Link key={stock.id} href={`/stock/${stock.symbol}`} className="idea-card">
                    <div className={`idea-badge ${isGainer ? 'buy' : 'sell'}`}>
                      {isGainer ? 'فرصة شراء محتملة' : 'مراقبة - جني أرباح'}
                    </div>
                    <h4 className="idea-title">{stock.nameAr}: تحليل مستويات الدعم والمقاومة</h4>
                    <p className="idea-desc">
                      يظهر سهم {stock.symbol} {isGainer ? 'زخماً إيجابياً' : 'تراجعاً طفيفاً'} مع اقترابه من مستويات {stock.latestPrice?.close.toFixed(2)} ريال. المؤشرات الفنية تشير إلى {isGainer ? 'احتمالية استمرار الصعود' : 'ضرورة الحذر من كسر الدعم'}.
                    </p>
                    <div className="idea-footer">
                      <div className="idea-author">
                        <div className="idea-avatar"></div>
                        <span>محلل آلي - {stock.symbol}</span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>اليوم</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
