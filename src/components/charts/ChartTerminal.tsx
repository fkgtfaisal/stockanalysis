'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { 
  Type, 
  MousePointer2, 
  TrendingUp, 
  Minus, 
  Square, 
  Circle, 
  Triangle, 
  Hash, 
  Layers, 
  Settings, 
  Maximize2, 
  Trash2,
  ChevronDown,
  Activity,
  BarChart2,
  LineChart,
  Grid,
  ArrowUpRight
} from 'lucide-react';
import CandlestickChart from './CandlestickChart';

interface ChartTerminalProps {
  data: any[];
  symbol: string;
  nameAr?: string;
  onCrosshairMove?: (data: any) => void;
  onTimeframeChange?: (tf: string) => void;
  currentTimeframe?: string;
}

export default function ChartTerminal({ data, symbol, nameAr, onCrosshairMove, onTimeframeChange, currentTimeframe = '1M' }: ChartTerminalProps) {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [chartType, setChartType] = useState<'candles' | 'line'>('candles');
  const [timeframe, setTimeframe] = useState('1M');
  const [showIndicators, setShowIndicators] = useState(false);
  const [enabledIndicators, setEnabledIndicators] = useState<string[]>(['sma20']);
  
  const [containerDimensions, setContainerDimensions] = useState({ width: 0, height: 550 });
  const containerRef = useRef<HTMLDivElement>(null);
  const chartWrapperRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);

  useEffect(() => {
    if (!chartWrapperRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      }
    });

    observer.observe(chartWrapperRef.current);
    return () => observer.disconnect();
  }, []);

  const toolCategories = [
    {
      name: 'مؤشرات وخطوط',
      items: [
        { id: 'cursor', icon: <MousePointer2 size={18} />, label: 'مؤشر' },
        { id: 'trend-line', icon: <TrendingUp size={18} />, label: 'خط اتجاه' },
        { id: 'ray', icon: <ArrowUpRight size={18} />, label: 'شعاع' },
        { id: 'horizontal-line', icon: <Minus size={18} />, label: 'خط أفقي' },
        { id: 'vertical-line', icon: <Minus style={{ transform: 'rotate(90deg)' }} size={18} />, label: 'خط عمودي' },
      ]
    },
    {
      name: 'فيبوناتشي وقنوات',
      items: [
        { id: 'fib-retracement', icon: <Hash size={18} />, label: 'فيبوناتشي' },
        { id: 'fib-extension', icon: <Layers size={18} />, label: 'امتداد فيبوناتشي' },
        { id: 'parallel-channel', icon: <Grid size={18} />, label: 'قناة متوازية' },
      ]
    },
    {
      name: 'أشكال هندسية',
      items: [
        { id: 'brush', icon: <Activity size={18} />, label: 'فرشاة' },
        { id: 'rectangle', icon: <Square size={18} />, label: 'مستطيل' },
        { id: 'circle', icon: <Circle size={18} />, label: 'دائرة' },
      ]
    },
    {
      name: 'قياس وتوقع',
      items: [
        { id: 'long-position', icon: <TrendingUp color="var(--green-primary)" size={18} />, label: 'مركز شراء' },
        { id: 'short-position', icon: <TrendingUp color="var(--red-primary)" style={{ transform: 'rotate(180deg)' }} size={18} />, label: 'مركز بيع' },
        { id: 'price-range', icon: <Maximize2 size={18} />, label: 'نطاق سعري' },
      ]
    }
  ];

  const availableIndicators = [
    { id: 'sma20', label: 'SMA 20' },
    { id: 'sma50', label: 'SMA 50' },
    { id: 'sma200', label: 'SMA 200' },
    { id: 'ema20', label: 'EMA 20' },
    { id: 'bb', label: 'Bollinger Bands' },
    { id: 'rsi', label: 'RSI (Oscillator)' },
    { id: 'macd', label: 'MACD (Oscillator)' },
  ];

  const toggleIndicator = (id: string) => {
    setEnabledIndicators(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleToolSelect = (toolId: string, onClick?: () => void) => {
    if (onClick) {
      onClick();
      return;
    }
    if (toolId === 'cursor') {
      setActiveTool(null);
    } else {
      setActiveTool(toolId);
    }
  };

  const deleteSelected = () => {
    if (chartRef.current) chartRef.current.removeSelected();
  };

  const clearDrawings = () => {
    if (chartRef.current) chartRef.current.clearAll();
  };

  // تصفية الأوفارلاي بناءً على ما هو مفعل
  const filteredOverlays = useMemo(() => {
    const overlays: any = {};
    if (enabledIndicators.includes('sma20')) overlays.sma20 = data.map(d => ({ time: d.date, value: d.sma20 })).filter(v => v.value);
    if (enabledIndicators.includes('sma50')) overlays.sma50 = data.map(d => ({ time: d.date, value: d.sma50 })).filter(v => v.value);
    if (enabledIndicators.includes('sma200')) overlays.sma200 = data.map(d => ({ time: d.date, value: d.sma200 })).filter(v => v.value);
    if (enabledIndicators.includes('ema20')) overlays.ema20 = data.map(d => ({ time: d.date, value: d.ema20 })).filter(v => v.value);
    
    if (enabledIndicators.includes('rsi')) overlays.rsi = data.map(d => ({ time: d.date, value: d.rsi })).filter(v => v.value);
    if (enabledIndicators.includes('macd')) {
      overlays.macd = data.map(d => ({ time: d.date, value: d.macd })).filter(v => v.value);
      overlays.macdSignal = data.map(d => ({ time: d.date, value: d.macdSignal })).filter(v => v.value);
      overlays.macdHistogram = data.map(d => ({ time: d.date, value: d.macdHistogram })).filter(v => v.value);
    }
    if (enabledIndicators.includes('bb')) {
      overlays.bbUpper = data.map(d => ({ time: d.date, value: d.bbUpper })).filter(v => v.value);
      overlays.bbMiddle = data.map(d => ({ time: d.date, value: d.bbMiddle })).filter(v => v.value);
      overlays.bbLower = data.map(d => ({ time: d.date, value: d.bbLower })).filter(v => v.value);
    }
    return overlays;
  }, [data, enabledIndicators]);

  const [hoveredData, setHoveredData] = useState<any>(null);

  const handleCrosshairMove = useCallback((d: any) => {
    setHoveredData(d);
    if (onCrosshairMove) onCrosshairMove(d);
  }, [onCrosshairMove]);

  return (
    <div className="chart-terminal-container glass-card" ref={containerRef}>
      {/* Top Header */}
      <div className="terminal-header">
        <div className="header-left">
          <div className="symbol-info">
            <span className="symbol-tag">سوق تداول - {nameAr || symbol} ({symbol})</span>
            <span className="timeframe-selector">
              {['1M', '3M', '6M', '1Y', 'ALL'].map(tf => (
                <button 
                  key={tf} 
                  className={`tf-btn ${currentTimeframe === tf ? 'active' : ''}`}
                  onClick={() => onTimeframeChange && onTimeframeChange(tf)}
                >
                  {tf === '1M' ? '١ شهر' : tf === '3M' ? '٣ أشهر' : tf === '6M' ? '٦ أشهر' : tf === '1Y' ? '١ سنة' : 'الكل'}
                </button>
              ))}
            </span>
          </div>
          
          <div className="divider"></div>
          
          <div className="chart-type-selector">
            <button className={`type-btn ${chartType === 'candles' ? 'active' : ''}`} onClick={() => setChartType('candles')} title="شموع يابانية">
              <BarChart2 size={16} />
            </button>
            <button className={`type-btn ${chartType === 'line' ? 'active' : ''}`} onClick={() => setChartType('line')} title="رسم خطي">
              <LineChart size={16} />
            </button>
          </div>

          <div className="divider"></div>

          <div style={{ position: 'relative' }}>
            <button className="indicator-btn" onClick={() => setShowIndicators(!showIndicators)}>
              <Activity size={16} />
              <span>المؤشرات</span>
              <ChevronDown size={14} />
            </button>
            
            {showIndicators && (
              <div className="indicators-dropdown glass-card">
                <div className="dropdown-label">المؤشرات الفنية</div>
                <div className="dropdown-list">
                  {availableIndicators.map(ind => (
                    <label key={ind.id} className="indicator-item">
                      <input 
                        type="checkbox" 
                        checked={enabledIndicators.includes(ind.id)}
                        onChange={() => toggleIndicator(ind.id)}
                      />
                      <span>{ind.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="header-right">
          <button className="action-btn" title="حذف جميع الرسومات" onClick={clearDrawings}>
            <Trash2 size={16} />
          </button>
          <button className="action-btn" title="الإعدادات">
            <Settings size={16} />
          </button>
          <button className="action-btn" title="تكبير">
            <Maximize2 size={16} />
          </button>
        </div>
      </div>

      <div className="terminal-main">
        {/* Left Toolbar */}
        <aside className="drawing-toolbar">
          <div className="toolbar-sections">
            {toolCategories.map((cat, idx) => (
              <div key={idx} className="tool-category">
                {cat.items.map(tool => (
                  <button 
                    key={tool.id} 
                    className={`tool-btn ${activeTool === tool.id || (tool.id === 'cursor' && !activeTool) ? 'active' : ''}`}
                    onClick={() => handleToolSelect(tool.id, (tool as any).onClick)}
                    title={tool.label}
                  >
                    {tool.icon}
                  </button>
                ))}
                <div className="cat-divider"></div>
              </div>
            ))}
          </div>
          <div className="toolbar-spacer"></div>
          <button className="tool-btn" onClick={clearDrawings} title="مسح">
            <Trash2 size={18} />
          </button>
        </aside>

        {/* Chart Area */}
        <div className="chart-area-wrapper" ref={chartWrapperRef}>
          <CandlestickChart 
            ref={chartRef}
            data={data} 
            symbol={symbol}
            overlays={filteredOverlays}
            activeDrawingTool={activeTool}
            onDrawingComplete={() => setActiveTool(null)}
            onCrosshairMove={handleCrosshairMove}
            height={containerDimensions.height}
          />
        </div>
      </div>

      {/* Terminal Footer Bar */}
      <div className="terminal-footer">
        {hoveredData ? (
          <div className="ohlc-bar fade-in">
            <div className="ohlc-item"><span className="label">O</span><span className="value">{hoveredData.candle?.open.toFixed(2)}</span></div>
            <div className="ohlc-item"><span className="label">H</span><span className="value">{hoveredData.candle?.high.toFixed(2)}</span></div>
            <div className="ohlc-item"><span className="label">L</span><span className="value">{hoveredData.candle?.low.toFixed(2)}</span></div>
            <div className="ohlc-item"><span className="label">C</span><span className="value">{hoveredData.candle?.close.toFixed(2)}</span></div>
            <div className="ohlc-item"><span className="label">Vol</span><span className="value">{hoveredData.volume ? (hoveredData.volume / 1000000).toFixed(2) + 'M' : '—'}</span></div>
            <div className="ohlc-item date-item"><span className="value">{hoveredData.time}</span></div>
          </div>
        ) : (
          <div className="footer-status">
            <span className="status-dot online"></span>
            <span className="status-text">متصل بالسوق - بيانات مباشرة</span>
          </div>
        )}
        <div className="footer-right">
          <span className="tz-info">UTC+3 (Riyadh)</span>
        </div>
      </div>

      <style jsx>{`
        .chart-terminal-container {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100%;
          border-radius: 12px;
          overflow: hidden;
          background: #131722;
          border: 1px solid #2a2e39;
        }
        .terminal-header {
          height: 48px;
          flex-shrink: 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 12px;
          border-bottom: 1px solid #2a2e39;
          background: #1c202a;
          position: relative;
          z-index: 100;
        }
        .header-left, .header-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .symbol-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .symbol-tag {
          font-weight: 800;
          color: var(--accent-blue);
          font-size: 14px;
        }
        .timeframe-selector {
          display: flex;
          background: #2a2e39;
          padding: 2px;
          border-radius: 6px;
        }
        .tf-btn {
          padding: 4px 10px;
          font-size: 11px;
          border-radius: 4px;
          color: #d1d4dc;
          transition: all 0.2s;
        }
        .tf-btn:hover { color: white; }
        .tf-btn.active {
          background: var(--accent-blue);
          color: white;
          font-weight: 700;
        }
        .divider {
          width: 1px;
          height: 24px;
          background: #2a2e39;
        }
        .type-btn, .action-btn {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #d1d4dc;
          border-radius: 6px;
          transition: background 0.2s;
        }
        .type-btn:hover, .action-btn:hover { background: #2a2e39; color: white; }
        .type-btn.active { color: var(--accent-blue); }
        
        .indicator-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          background: transparent;
          color: #d1d4dc;
          font-size: 12px;
          font-weight: 600;
          border-radius: 6px;
        }
        .indicator-btn:hover { background: #2a2e39; color: white; }

        .indicators-dropdown {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 8px;
          width: 220px;
          background: #1c202a;
          border: 1px solid #2a2e39;
          border-radius: 8px;
          padding: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.5);
          z-index: 1000;
        }
        .dropdown-label {
          font-size: 11px;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 12px;
          font-weight: 800;
          letter-spacing: 0.05em;
        }
        .dropdown-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .indicator-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          color: #d1d4dc;
          cursor: pointer;
          padding: 6px 8px;
          border-radius: 4px;
          transition: background 0.2s;
        }
        .indicator-item:hover { background: #2a2e39; color: white; }
        .indicator-item input {
          width: 16px;
          height: 16px;
          accent-color: var(--accent-blue);
        }

        .terminal-main {
          display: flex;
          flex: 1;
          height: calc(100% - 78px);
          overflow: hidden;
        }
        .drawing-toolbar {
          width: 44px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 8px 0;
          border-right: 1px solid #2a2e39;
          background: #1c202a;
          position: relative;
          z-index: 50;
          overflow-y: auto;
        }
        .toolbar-sections {
          display: flex;
          flex-direction: column;
          width: 100%;
          align-items: center;
        }
        .tool-category {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
        }
        .cat-divider {
          width: 20px;
          height: 1px;
          background: #2a2e39;
          margin: 6px 0;
        }
        .tool-btn {
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #d1d4dc;
          border-radius: 5px;
          margin-bottom: 3px;
          transition: all 0.2s;
        }
        .tool-btn:hover { background: #363c4e; color: white; }
        .tool-btn.active {
          background: rgba(41, 98, 255, 0.25);
          color: #2962ff;
          border: 1px solid rgba(41, 98, 255, 0.5);
        }
        .toolbar-spacer { flex: 1; }
        .chart-area-wrapper {
          flex: 1;
          background: #131722;
          position: relative;
          overflow: hidden;
        }

        .terminal-footer {
          height: 30px;
          background: #1c202a;
          border-top: 1px solid #2a2e39;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 12px;
          font-size: 11px;
          color: #d1d4dc;
          z-index: 100;
        }
        .ohlc-bar {
          display: flex;
          gap: 16px;
        }
        .ohlc-item {
          display: flex;
          gap: 5px;
        }
        .ohlc-item .label { color: #787b86; }
        .ohlc-item .value { font-weight: 600; color: #d1d4dc; }
        .date-item { margin-left: 10px; color: #787b86; }
        
        .footer-status {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }
        .status-dot.online { background: #089981; box-shadow: 0 0 5px #089981; }
        .tz-info { color: #787b86; font-size: 10px; }
      `}</style>
    </div>
  );
}
