'use client';

import { useEffect, useMemo, useState, use, useRef } from 'react';
import { fetchAllStocksData } from '@/lib/actions';
import { getLocalizedStockName, getLocalizedSectorName } from '@/lib/utils/localization';
import type { StockWithData, DailyPrice } from '@/lib/data/seed-data';
import { computeTechnicalSummary, computeChartIndicators, computePerformanceStats, type TechnicalSummary, type PerformanceStats } from '@/lib/indicators/technical-engine';
import dynamic from 'next/dynamic';
import TechnicalGauge from '@/components/TechnicalGauge';
import TechnicalDetails from '@/components/stock/TechnicalDetails';
import TechnicalTerminal from '@/components/stock/TechnicalTerminal';
import FinancialsTerminal from '@/components/stock/FinancialsTerminal';
import { Bell, Sparkles, Brain, Info, MessageSquare, ChevronLeft, Calendar, BarChart3, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePricePulse } from '@/context/PriceContext';
import { generateAIReport } from '@/lib/ai-actions';
import BacktestPanel from '@/components/stock/BacktestPanel';
import BondsSukukPanel from '@/components/stock/BondsSukukPanel';
import PatternPanel from '@/components/stock/PatternPanel';
import ReactMarkdown from 'react-markdown';
import AlertModal from '@/components/AlertModal';
import { useAlerts } from '@/context/AlertContext';
import SimilarStocks from '@/components/stock/SimilarStocks';

const ChartTerminal = dynamic(() => import('@/components/charts/ChartTerminal'), { ssr: false });

const TIME_RANGES = [
  { key: '1M', label: 'شهر', days: 22 },
  { key: '3M', label: '٣ أشهر', days: 66 },
  { key: '6M', label: '٦ أشهر', days: 132 },
  { key: '1Y', label: 'سنة', days: 252 },
  { key: 'ALL', label: 'الكل', days: 9999 },
];

type ActiveTab = 'overview' | 'technicals' | 'financials' | 'ownership' | 'history' | 'ai' | 'backtest' | 'bonds' | 'patterns';

export default function StockPage({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = use(params);
  const { pulses } = usePricePulse();
  
  const [stocks, setStocks] = useState<StockWithData[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [timeRange, setTimeRange] = useState<string>('1Y');
  const [hoveredData, setHoveredData] = useState<any>(null);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const { refreshAlerts } = useAlerts();
  const [owners, setOwners] = useState<any[]>([]);
  
  useEffect(() => {
    fetchAllStocksData().then(setStocks);
  }, []);

  const stock = useMemo(() => stocks.find(s => s.symbol === symbol), [stocks, symbol]);
  const prices = useMemo(() => stock?.dailyPrices || [], [stock]);

  useEffect(() => {
    if (activeTab === 'ownership' && stock) {
      import('@/lib/actions').then(m => m.fetchOwnerRecords(stock.id)).then(setOwners);
    }
  }, [activeTab, stock]);

  const filteredPrices = useMemo(() => {
    if (prices.length === 0) return [];
    const range = TIME_RANGES.find(r => r.key === timeRange);
    const sliced = prices.slice(-(range?.days || 22));
    const indicators = computeChartIndicators(prices);
    
    return sliced.map(p => {
      return {
        ...p,
        sma20: indicators.sma20.find(i => i.time === p.date)?.value,
        sma50: indicators.sma50.find(i => i.time === p.date)?.value,
        sma200: indicators.sma50.find(i => i.time === p.date)?.value, // Simplified
        ema20: indicators.ema20.find(i => i.time === p.date)?.value,
        rsi: indicators.rsi.find(i => i.time === p.date)?.value,
        macd: indicators.macd.find(i => i.time === p.date)?.value,
        macdSignal: indicators.macdSignal.find(i => i.time === p.date)?.value,
        macdHistogram: indicators.macdHistogram.find(i => i.time === p.date)?.value,
        bbUpper: indicators.bollingerUpper.find(i => i.time === p.date)?.value,
        bbMiddle: indicators.bollingerMiddle.find(i => i.time === p.date)?.value,
        bbLower: indicators.bollingerLower.find(i => i.time === p.date)?.value,
      };
    });
  }, [prices, timeRange]);

  const techSummary = useMemo(() => prices.length > 0 ? computeTechnicalSummary(prices) : null, [prices]);
  const performanceStats = useMemo(() => prices.length > 0 ? computePerformanceStats(prices) : null, [prices]);

  const thinkingMessages = [
    "جاري قراءة بيانات الشموع اليابانية...",
    "تحليل مؤشرات الزخم والسيولة...",
    "مقارنة السهم مع أداء القطاع...",
    "تحديد مستويات الدعم والمقاومة القوية...",
    "إعداد التقرير النهائي..."
  ];

  const [thinkingIndex, setThinkingIndex] = useState(0);
  useEffect(() => {
    let interval: any;
    if (isGeneratingAI) {
      interval = setInterval(() => {
        setThinkingIndex((prev) => (prev + 1) % thinkingMessages.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isGeneratingAI]);

  if (!stock) return <div className="loading-state">جاري تحميل بيانات {symbol}...</div>;
  if (prices.length === 0) return <div className="loading-state">لا توجد بيانات متاحة لهذا السهم</div>;

  const latest = prices[prices.length - 1];
  const pulseValue = pulses[symbol] || 0;

  // Localization fallback
  const displayNameAr = getLocalizedStockName(symbol, stock.nameAr);

  const currentPrice = latest.close * (1 + pulseValue);
  const changeValue = latest.close * pulseValue;
  const isPositive = pulseValue >= 0;

  return (
    <div className={`stock-terminal-page ${activeTab === 'ai' ? 'ai-active' : ''}`}>
      {/* Category Path (TradingView style) */}
      <nav className="category-path">
        <span>الأسواق</span> <ChevronLeft size={12} />
        <span>السعودية</span> <ChevronLeft size={12} />
        <span>الأسهم</span> <ChevronLeft size={12} />
        <span className="current">{stock.sector.nameAr}</span>
      </nav>

      <header className="terminal-header">
        <div className="header-left">
          <div className="stock-identity">
            <div className="stock-logo-large">{displayNameAr.charAt(0)}</div>
            <div className="stock-names-group">
              <div className="h-row">
                <h1 className="symbol-name">{displayNameAr}</h1>
                <span className="stock-name-tag">{stock.symbol}</span>
                {stock.complianceStatus && (
                  <span className={`compliance-badge ${stock.complianceStatus}`}>
                    {stock.complianceStatus === 'compliant' ? 'نقي' : stock.complianceStatus === 'mixed' ? 'مختلط' : 'غير متوافق'}
                  </span>
                )}
              </div>
              <div className="exchange-info">تـداول • {stock.sector.nameAr} • ريال سعودي</div>
            </div>
          </div>
        </div>

        <div className="header-right">
          <div className="price-primary-group">
            <div className={`price-value ${isPositive ? 'up' : 'down'}`}>
              {currentPrice.toFixed(2)}
            </div>
            <div className={`price-change ${isPositive ? 'up' : 'down'}`}>
              {isPositive ? '+' : ''}{changeValue.toFixed(2)} ({isPositive ? '+' : ''}{(pulseValue * 100).toFixed(2)}%)
            </div>
          </div>
          <div className="market-state">
            <span className="state-dot open"></span>
            سوق مفتوح
          </div>
          <button className="btn-alert" onClick={() => setIsAlertModalOpen(true)}>
            <Bell size={18} />
            <span>تنبيه</span>
          </button>
        </div>
      </header>

      <nav className="terminal-tabs">
        {[
          { id: 'overview', label: 'نظرة عامة' },
          { id: 'technicals', label: 'التحليل الفني' },
          { id: 'financials', label: 'البيانات المالية' },
          { id: 'ownership', label: 'كبار الملاك' },
          { id: 'bonds', label: 'السندات والصكوك' }, // الميزة الجديدة
          { id: 'patterns', label: 'النماذج الفنية' },
          { id: 'history', label: 'التاريخ' },
          { id: 'backtest', label: 'اختبار الاستراتيجيات' },
          { id: 'ai', label: 'التحليل الذكي' },
        ].map(tab => (
          <button 
            key={tab.id}
            className={`t-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id as ActiveTab)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="terminal-content">
        <div className="content-fluid">
          {activeTab === 'overview' && (
            <div className="overview-layout fade-in">
              <div className="chart-section-card">
                <ChartTerminal 
                  data={filteredPrices} 
                  symbol={symbol}
                  nameAr={stock.nameAr}
                  currentTimeframe={timeRange}
                  onTimeframeChange={setTimeRange}
                  onCrosshairMove={setHoveredData} 
                />
              </div>

              <div className="summary-widgets">
                {aiReport && (
                  <div className="compact-ai-card">
                    <div className="c-ai-header">
                      <Sparkles size={16} /> <span>المحلل الذكي: {stock.nameAr}</span>
                    </div>
                    <p className="c-ai-text">{aiReport.split('\n').filter(l => l.length > 30)[0]}</p>
                    <button onClick={() => setActiveTab('ai')} className="c-ai-more">قراءة التقرير الكامل</button>
                  </div>
                )}
                
                <div className="widget-card">
                  <h4 className="w-title">إحصائيات الأداء</h4>
                  {performanceStats && (
                    <div className="perf-grid">
                      <div className="perf-item"><span>1 أسبوع</span> <span className={performanceStats['1W']! >= 0 ? 'up':'down'}>{performanceStats['1W']}%</span></div>
                      <div className="perf-item"><span>1 شهر</span> <span className={performanceStats['1M']! >= 0 ? 'up':'down'}>{performanceStats['1M']}%</span></div>
                      <div className="perf-item"><span>3 أشهر</span> <span className={performanceStats['3M']! >= 0 ? 'up':'down'}>{performanceStats['3M']}%</span></div>
                      <div className="perf-item"><span>1 سنة</span> <span className={performanceStats['1Y']! >= 0 ? 'up':'down'}>{performanceStats['1Y']}%</span></div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'technicals' && techSummary && (
            <TechnicalTerminal summary={techSummary} />
          )}

          {activeTab === 'financials' && (
            <FinancialsTerminal stock={stock} />
          )}

          {activeTab === 'bonds' && (
            <BondsSukukPanel stockId={stock.id} stockSymbol={stock.symbol} />
          )}

          {activeTab === 'ownership' && (
            <div className="ownership-container fade-in">
              <div className="card">
                <div className="card-header">قائمة كبار الملاك (5% فأكثر)</div>
                <div className="table-wrapper">
                  <table className="terminal-table">
                    <thead>
                      <tr>
                        <th>اسم المالك</th>
                        <th>النسبة</th>
                        <th>التغير</th>
                        <th>التاريخ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {owners.length > 0 ? owners.map((owner, i) => (
                        <tr key={i}>
                          <td className="bold">{owner.ownerNameAr}</td>
                          <td>{owner.percentage}%</td>
                          <td className={parseFloat(owner.change) > 0 ? 'up' : parseFloat(owner.change) < 0 ? 'down' : ''}>
                             {parseFloat(owner.change) > 0 ? '+' : ''}{owner.change === '0.00' ? '-' : owner.change + '%'}
                          </td>
                          <td>{owner.date}</td>
                        </tr>
                      )) : (
                        <tr><td colSpan={4} className="empty-msg">لا توجد بيانات متاحة لكبار الملاك حالياً</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="history-container fade-in">
              <div className="card history-card">
                <div className="card-header">سجل الأسعار التاريخي</div>
                <div className="table-responsive">
                  <table className="terminal-table">
                    <thead>
                      <tr>
                        <th>التاريخ</th>
                        <th>الإغلاق</th>
                        <th>التغير</th>
                        <th>التغير %</th>
                        <th>حجم التداول</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prices.slice(-60).reverse().map((p, i) => {
                        const isNaNVal = isNaN(p.changePercent);
                        const isPositive = !isNaNVal && p.changePercent >= 0;
                        return (
                          <tr key={i}>
                            <td className="date-cell">{p.date}</td>
                            <td className="bold mono-cell">{p.close.toFixed(2)}</td>
                            <td className={`mono-cell ${isNaNVal ? '' : isPositive ? 'up' : 'down'}`}>
                              {isNaNVal ? '—' : `${isPositive ? '+' : ''}${p.changeAmount.toFixed(2)}`}
                            </td>
                            <td className={`mono-cell ${isNaNVal ? '' : isPositive ? 'up' : 'down'}`}>
                              {isNaNVal ? '—' : `${isPositive ? '+' : ''}${p.changePercent.toFixed(2)}%`}
                            </td>
                            <td className="mono-cell">{p.volume.toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'patterns' && (
            <div className="patterns-container fade-in">
              <PatternPanel prices={prices} />
            </div>
          )}

          {activeTab === 'backtest' && (
            <div className="backtest-container fade-in">
              <BacktestPanel prices={prices} />
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="ai-container fade-in">
              {!aiReport && !isGeneratingAI && (
                <div className="ai-empty">
                  <Brain size={80} strokeWidth={1} />
                  <h2>تحليل ذكي معمق لـ {stock.nameAr}</h2>
                  <p>سيقوم المحرك بدراسة كافة المؤشرات الفنية والبيانات التاريخية لصياغة تقرير احترافي.</p>
                  <button className="btn-generate-ai" onClick={async () => {
                     if (!techSummary) return;
                     setIsGeneratingAI(true);
                     try {
                        const res = await generateAIReport({ 
                          symbol, 
                          name: stock.nameAr, 
                          sector: stock.sector.nameAr,
                          currentPrice, 
                          change: latest.changeAmount,
                          changePercent: latest.changePercent,
                          techSummary,
                          periodStats: {
                            periodHigh: Math.max(...prices.slice(-22).map(p => p.high)),
                            periodLow: Math.min(...prices.slice(-22).map(p => p.low)),
                            avgVolume: prices.reduce((a, b) => a + b.volume, 0) / (prices.length || 1)
                          }
                        });
                        if (res.report) setAiReport(res.report);
                     } finally { setIsGeneratingAI(false); }
                  }}>ابدأ التحليل الآن</button>
                </div>
              )}
              {isGeneratingAI && (
                <div className="ai-loading">
                  <div className="ai-spinner"></div>
                  <h3>جاري معالجة البيانات...</h3>
                  <p>{thinkingMessages[thinkingIndex]}</p>
                </div>
              )}
              {aiReport && !isGeneratingAI && (
                <div className="ai-report markdown-body">
                  <ReactMarkdown>{aiReport}</ReactMarkdown>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="terminal-sidebar">
          {techSummary && (
             <div className="sidebar-widget">
               <TechnicalGauge summary={techSummary} title="الملخص الفني" height={140} />
               <div className="gauge-status-text" style={{ 
                 color: techSummary.overallRating.includes('BUY') ? 'var(--green-primary)' : techSummary.overallRating.includes('SELL') ? 'var(--red-primary)' : 'var(--text-secondary)'
               }}>
                 {techSummary.overallRating === 'STRONG_BUY' ? 'شراء قوي' : techSummary.overallRating === 'BUY' ? 'شراء' : 'محايد'}
               </div>
             </div>
          )}
          
          <div className="sidebar-widget">
            <h4 className="w-title">بيانات السهم</h4>
            <div className="mini-stats">
              <div className="ms-item"><span>مكرر الأرباح</span> <span>{stock.fundamentals?.peRatio || '—'}</span></div>
              <div className="ms-item"><span>عائد التوزيع</span> <span>{stock.fundamentals?.dividendYield ?? '—'}%</span></div>
              <div className="ms-item"><span>ربحية السهم</span> <span>{stock.fundamentals?.eps ?? '—'}</span></div>
              <div className="ms-item"><span>القيمة السوقية</span> <span>{stock.fundamentals?.marketCap ? stock.fundamentals.marketCap.toFixed(1) + 'B' : '—'}</span></div>
            </div>
          </div>

          <div className="sidebar-widget">
            <h4 className="w-title">معلومات الشركة</h4>
            <div className="company-brief">
              <p>تعتبر {stock.nameAr} من الشركات الرائدة في قطاع {stock.sector.nameAr} في السوق السعودي، وتتميز بأداء مالي مستقر وجاذبية استثمارية عالية للمؤسسات.</p>
            </div>
          </div>
        </aside>
      </main>

      <SimilarStocks currentSymbol={symbol} sectorId={stock.sectorId} stocks={stocks} />

      <AlertModal 
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        stock={{ id: stock.id, symbol: stock.symbol, nameAr: stock.nameAr }}
        currentPrice={currentPrice}
        onSuccess={refreshAlerts}
      />

      <style jsx>{`
        .loading-state { padding: 100px; text-align: center; background: var(--bg-primary); min-height: 100vh; }
        .stock-terminal-page { background: var(--bg-primary); min-height: 100vh; display: flex; flex-direction: column; }
        
        .category-path { display: flex; align-items: center; gap: 8px; padding: 12px 24px; font-size: 11px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.8; }
        .category-path .current { color: var(--accent-blue); font-weight: 700; }

        .terminal-header { display: flex; justify-content: space-between; align-items: center; padding: 0 24px 24px; border-bottom: 1px solid var(--border-color); }
        .stock-identity { display: flex; align-items: center; gap: 16px; }
        .stock-logo-large { width: 44px; height: 44px; background: linear-gradient(135deg, var(--accent-blue), #7c3aed); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 800; font-size: 20px; box-shadow: 0 8px 16px rgba(41, 98, 255, 0.2); }
        .stock-names-group { display: flex; flex-direction: column; gap: 2px; }
        .h-row { display: flex; align-items: baseline; gap: 10px; }
        .symbol-name { font-size: 28px; font-weight: 900; color: #fff; letter-spacing: -0.5px; margin: 0; }
        .stock-name-tag { font-size: 20px; color: var(--text-primary); font-weight: 600; }
        .exchange-info { font-size: 11px; color: var(--text-secondary); font-weight: 600; opacity: 0.6; }

        .header-right { display: flex; align-items: center; gap: 32px; }
        .price-primary-group { text-align: left; }
        .price-value { font-size: 32px; font-weight: 900; line-height: 1; margin-bottom: 4px; }
        .price-value.up { color: var(--green-primary); }
        .price-value.down { color: var(--red-primary); }
        .price-change { font-size: 14px; font-weight: 700; }
        .price-change.up { color: var(--green-primary); }
        .price-change.down { color: var(--red-primary); }
        .market-state { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--text-secondary); font-weight: 700; }
        .state-dot { width: 6px; height: 6px; border-radius: 50%; }
        .state-dot.open { background: var(--green-primary); box-shadow: 0 0 8px var(--green-primary); }
        .btn-alert { background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border-color); color: #fff; padding: 10px 18px; border-radius: 8px; display: flex; align-items: center; gap: 8px; font-weight: 700; cursor: pointer; transition: all 0.2s; }
        .btn-alert:hover { background: rgba(255, 255, 255, 0.1); border-color: var(--accent-blue); }

        .terminal-tabs { display: flex; gap: 4px; padding: 0 24px; border-bottom: 1px solid var(--border-color); background: rgba(255, 255, 255, 0.01); }
        .t-tab { padding: 14px 24px; font-size: 14px; font-weight: 600; color: var(--text-secondary); border: none; background: none; cursor: pointer; position: relative; transition: all 0.2s; }
        .t-tab:hover { color: #fff; }
        .t-tab.active { color: var(--accent-blue); }
        .t-tab.active::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 3px; background: var(--accent-blue); border-radius: 3px 3px 0 0; }

        .compliance-badge { font-size: 11px; padding: 2px 8px; border-radius: 4px; font-weight: 800; text-transform: uppercase; margin-right: 8px; align-self: center; }
        .compliance-badge.compliant { background: rgba(0, 194, 136, 0.15); color: #00c288; border: 1px solid rgba(0, 194, 136, 0.3); }
        .compliance-badge.mixed { background: rgba(255, 152, 0, 0.15); color: #ff9800; border: 1px solid rgba(255, 152, 0, 0.3); }
        .compliance-badge.non_compliant { background: rgba(255, 82, 82, 0.15); color: #ff5252; border: 1px solid rgba(255, 82, 82, 0.3); }

        .ownership-container { padding: 24px; }
        .empty-msg { text-align: center; color: var(--text-secondary); padding: 40px !important; }
        .table-wrapper, .table-responsive { overflow-x: auto; width: 100%; }

        .terminal-table { width: 100%; border-collapse: collapse; text-align: right; }
        .terminal-table th { padding: 12px 16px; font-size: 12px; color: var(--text-secondary); border-bottom: 1px solid var(--border-color); font-weight: 800; text-transform: uppercase; }
        .terminal-table td { padding: 12px 16px; border-bottom: 1px solid rgba(255, 255, 255, 0.03); font-size: 14px; }
        .terminal-table tr:hover { background: rgba(255, 255, 255, 0.02); }
        
        .mono-cell { font-family: 'Geist Mono', monospace; letter-spacing: -0.5px; }
        .date-cell { color: var(--text-secondary); font-family: 'Geist Mono', monospace; font-size: 13px; }
        .history-card { margin: 24px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; }

        .terminal-content { flex: 1; display: grid; grid-template-columns: 1fr 340px; }
        .content-fluid { min-height: 800px; border-left: 1px solid var(--border-color); }
        .terminal-sidebar { padding: 24px; display: flex; flex-direction: column; gap: 24px; background: rgba(255, 255, 255, 0.01); }

        .overview-layout { display: flex; flex-direction: column; }
        .chart-section-card { 
          height: 600px; 
          padding: 0 24px;
          border-bottom: 1px solid var(--border-color); 
          display: flex;
          flex-direction: column;
        }
        .summary-widgets { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; padding: 24px; }
        .widget-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px; }
        .w-title { font-size: 13px; font-weight: 800; color: var(--text-secondary); margin-bottom: 20px; text-transform: uppercase; border-right: 3px solid var(--accent-blue); padding-right: 12px; }

        .perf-grid { display: flex; flex-direction: column; gap: 12px; }
        .perf-item { display: flex; justify-content: space-between; font-size: 14px; padding-bottom: 8px; border-bottom: 1px solid rgba(255, 255, 255, 0.03); }
        .perf-item span:first-child { color: var(--text-secondary); }
        .perf-item span:last-child { font-weight: 700; }
        .up { color: var(--green-primary); }
        .down { color: var(--red-primary); }

        .compact-ai-card { background: linear-gradient(135deg, rgba(41, 98, 255, 0.1), rgba(124, 58, 237, 0.1)); border: 1px solid rgba(41, 98, 255, 0.2); border-radius: 16px; padding: 24px; position: relative; overflow: hidden; }
        .c-ai-header { display: flex; align-items: center; gap: 10px; font-weight: 800; color: var(--accent-blue); margin-bottom: 12px; }
        .c-ai-text { font-size: 14px; line-height: 1.6; color: var(--text-primary); opacity: 0.9; margin-bottom: 16px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
        .c-ai-more { background: var(--accent-blue); color: white; border: none; padding: 8px 16px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; }

        .sidebar-widget { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px; }
        .gauge-status-text { text-align: center; font-size: 20px; font-weight: 900; margin-top: -10px; }
        .mini-stats { display: flex; flex-direction: column; gap: 10px; }
        .ms-item { display: flex; justify-content: space-between; font-size: 13px; }
        .ms-item span:first-child { color: var(--text-secondary); }
        .ms-item span:last-child { font-weight: 700; color: var(--text-primary); }
        .company-brief p { font-size: 13px; line-height: 1.6; color: var(--text-secondary); }

        .ai-active .terminal-sidebar { display: none; }
        .ai-active .terminal-content { grid-template-columns: 1fr; }
        .ai-container { min-height: 800px; display: flex; flex-direction: column; }
        .ai-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 100px; color: var(--text-secondary); }
        .ai-empty h2 { color: #fff; margin: 20px 0 10px; }
        .btn-generate-ai { margin-top: 32px; background: var(--accent-blue); color: white; border: none; padding: 16px 48px; border-radius: 12px; font-size: 16px; font-weight: 800; cursor: pointer; transition: all 0.2s; }
        .ai-loading { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 100px; }
        .ai-report { padding: 40px 60px; max-width: 1000px; margin: 0 auto; line-height: 1.8; }

        @media (max-width: 1200px) {
          .terminal-content { grid-template-columns: 1fr; }
          .terminal-sidebar { grid-row: 2; border-top: 1px solid var(--border-color); }
        }
      `}</style>
    </div>
  );
}
