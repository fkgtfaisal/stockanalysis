import { useEffect, useRef, useCallback, memo, forwardRef, useImperativeHandle } from 'react';
import { createChart, CandlestickSeries, HistogramSeries, LineSeries, type IChartApi, ColorType } from 'lightweight-charts';
import type { DailyPrice } from '@/lib/data/seed-data';
import { usePricePulse } from '@/context/PriceContext';
import { useState } from 'react';
import { MousePointer2 } from 'lucide-react';

import {
  DrawingManager,
  TrendLine,
  HorizontalLine,
  VerticalLine,
  CrossLine,
  Ray,
  ExtendedLine,
  InfoLine,
  TrendAngle,
  HorizontalRay,
  ParallelChannel,
  FibRetracement,
  FibExtension,
  FibChannel,
  FibTimeZone,
  Rectangle,
  Circle,
  Triangle,
  Arrow,
  TextAnnotation,
  Callout,
  PriceRange,
  DateRange,
  LongPosition,
  ShortPosition,
  Brush,
  Highlighter,
} from 'lightweight-charts-drawing';

export interface ChartOverlays {
  sma20?: { time: string; value: number }[];
  sma50?: { time: string; value: number }[];
  sma200?: { time: string; value: number }[];
  ema20?: { time: string; value: number }[];
  ema50?: { time: string; value: number }[];
  rsi?: { time: string; value: number }[];
  macd?: { time: string; value: number }[];
  macdSignal?: { time: string; value: number }[];
  macdHistogram?: { time: string; value: number }[];
  bbUpper?: { time: string; value: number }[];
  bbMiddle?: { time: string; value: number }[];
  bbLower?: { time: string; value: number }[];
}

export interface ComparisonData {
  symbol: string;
  name: string;
  data: { time: string; value: number }[];
  color: string;
}

const TOOL_CONFIG: Record<string, { anchors: number; color: string }> = {
  'cursor': { anchors: 0, color: '' },
  'horizontal-line': { anchors: 1, color: '#f59e0b' },
  'vertical-line': { anchors: 1, color: '#f59e0b' },
  'cross-line': { anchors: 1, color: '#f59e0b' },
  'trend-line': { anchors: 2, color: '#2962ff' },
  'ray': { anchors: 2, color: '#2962ff' },
  'extended-line': { anchors: 2, color: '#2962ff' },
  'horizontal-ray': { anchors: 2, color: '#f59e0b' },
  'parallel-channel': { anchors: 3, color: '#00bcd4' },
  'fib-retracement': { anchors: 2, color: '#ff9800' },
  'fib-extension': { anchors: 3, color: '#ff9800' },
  'fib-channel': { anchors: 3, color: '#ff9800' },
  'fib-time-zone': { anchors: 2, color: '#ff9800' },
  'rectangle': { anchors: 2, color: '#2962ff' },
  'circle': { anchors: 2, color: '#e91e63' },
  'triangle': { anchors: 3, color: '#ff9800' },
  'brush': { anchors: 2, color: '#2962ff' },
  'highlighter': { anchors: 2, color: 'rgba(255, 235, 59, 0.4)' },
  'text-annotation': { anchors: 1, color: '#ffffff' },
  'callout': { anchors: 2, color: '#ffffff' },
  'long-position': { anchors: 3, color: '#089981' },
  'short-position': { anchors: 3, color: '#f23645' },
  'price-range': { anchors: 2, color: '#2196f3' },
  'date-range': { anchors: 2, color: '#2196f3' },
  'arrow': { anchors: 2, color: '#ff5252' },
};

const getToolId = (toolName: string) => toolName.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();

function createDrawingInstance(tool: string, id: string, anchors: any[], style: any = {}): any {
  const defaultStyle = { lineColor: '#2962FF', lineWidth: 2, ...style };
  switch (tool) {
    case 'horizontal-line': return new HorizontalLine(id, anchors, defaultStyle);
    case 'vertical-line': return new VerticalLine(id, anchors, defaultStyle);
    case 'cross-line': return new CrossLine(id, anchors, defaultStyle);
    case 'trend-line': return new TrendLine(id, anchors, defaultStyle);
    case 'ray': return new Ray(id, anchors, defaultStyle);
    case 'extended-line': return new ExtendedLine(id, anchors, defaultStyle);
    case 'horizontal-ray': return new HorizontalRay(id, anchors, defaultStyle);
    case 'fib-retracement': return new FibRetracement(id, anchors);
    case 'fib-extension': return new FibExtension(id, anchors);
    case 'fib-channel': return new FibChannel(id, anchors, defaultStyle);
    case 'fib-time-zone': return new FibTimeZone(id, anchors, defaultStyle);
    case 'rectangle': return new Rectangle(id, anchors, defaultStyle);
    case 'circle': return new Circle(id, anchors, defaultStyle);
    case 'triangle': return new Triangle(id, anchors, defaultStyle);
    case 'brush': return new Brush(id, anchors, defaultStyle);
    case 'highlighter': return new Highlighter(id, anchors, defaultStyle);
    case 'text-annotation': return new TextAnnotation(id, anchors, defaultStyle);
    case 'callout': return new Callout(id, anchors, defaultStyle);
    case 'parallel-channel': return new ParallelChannel(id, anchors, defaultStyle);
    case 'long-position': return new LongPosition(id, anchors, defaultStyle);
    case 'short-position': return new ShortPosition(id, anchors, defaultStyle);
    case 'price-range': return new PriceRange(id, anchors, defaultStyle);
    case 'date-range': return new DateRange(id, anchors, defaultStyle);
    case 'arrow': return new Arrow(id, anchors, defaultStyle);
    default: return null;
  }
}

interface CandlestickChartProps {
  data: DailyPrice[];
  overlays?: ChartOverlays;
  comparisonData?: ComparisonData[];
  onCrosshairMove?: (data: any) => void;
  activeDrawingTool?: string | null;
  onDrawingComplete?: () => void;
  height?: number;
  symbol: string;
}

const CandlestickChartInner = forwardRef<any, CandlestickChartProps>((props, ref) => {
  const { data, overlays, comparisonData, onCrosshairMove, activeDrawingTool, onDrawingComplete, height = 550, symbol } = props;
  
  // حفظ مرجع لآخر نسخة من回调 لتجنب الـ Infinite Loops في الـ Effect
  const onCrosshairMoveRef = useRef(onCrosshairMove);
  useEffect(() => {
    onCrosshairMoveRef.current = onCrosshairMove;
  }, [onCrosshairMove]);

  const containerRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.applyOptions({
        handleScroll: { mouseWheel: isFocused },
        handleScale: { mouseWheel: isFocused },
      });
    }
  }, [isFocused]);

  const candlestickSeriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<any>(null);
  const overlaySeriesRefs = useRef<Record<string, any>>({});
  const drawingManagerRef = useRef<DrawingManager | null>(null);
  const isDeletingRef = useRef(false);
  const currentSelectedIdRef = useRef<string | null>(null);
  const pendingAnchorsRef = useRef<any[]>([]);
  const previewDrawingId = '__preview__';

  const { pulses, basePrices, lastTick, lastSync } = usePricePulse();

  // 1. الأساس: إنشاء الرسم البياني
  useEffect(() => {
    if (!containerRef.current) return;

    const chartOptions: any = {
      layout: {
        background: { type: ColorType.Solid, color: '#131722' },
        textColor: '#d1d4dc',
        fontFamily: 'Inter, Tajawal, sans-serif',
        fontSize: 12,
      },
      grid: {
        vertLines: { color: 'rgba(42, 46, 57, 0.5)' },
        horzLines: { color: 'rgba(42, 46, 57, 0.5)' },
      },
      crosshair: {
        mode: 0,
        vertLine: { color: '#758696', width: 1, style: 2, labelBackgroundColor: '#131722' },
        horzLine: { color: '#758696', width: 1, style: 2, labelBackgroundColor: '#131722' },
      },
      rightPriceScale: {
        borderColor: 'rgba(197, 203, 206, 0.1)',
        scaleMargins: { top: 0.1, bottom: 0.2 },
      },
      timeScale: {
        borderColor: 'rgba(197, 203, 206, 0.1)',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 5,
        barSpacing: 10,
      },
      handleScroll: {
        mouseWheel: false,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true,
      },
      handleScale: {
        mouseWheel: false,
        pinch: true,
        axisPressedMouseMove: true,
      },
      width: containerRef.current.clientWidth,
      height,
    };

    const chart = createChart(containerRef.current, chartOptions);
    chartRef.current = chart;

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#089981',
      downColor: '#f23645',
      borderUpColor: '#089981',
      borderDownColor: '#f23645',
      wickUpColor: '#089981',
      wickDownColor: '#f23645',
    });
    candlestickSeriesRef.current = candlestickSeries;

    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: '#26a69a',
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });
    volumeSeriesRef.current = volumeSeries;
    chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });

    const manager = new DrawingManager();
    manager.attach(chart, candlestickSeries, containerRef.current!);
    drawingManagerRef.current = manager;

    // Load saved drawings
    const saved = localStorage.getItem(`drawings_${symbol}`);
    if (saved) {
      try {
        JSON.parse(saved).forEach((d: any) => {
          const drawing = createDrawingInstance(d.tool, d.id, d.anchors, d.style);
          if (drawing) manager.addDrawing(drawing);
        });
      } catch (e) {}
    }

    const saveDrawings = () => {
      if (isDeletingRef.current) return;
      const storable = manager.getAllDrawings().filter(d => d.id !== previewDrawingId).map(d => ({
        id: d.id, tool: d.type, anchors: d.anchors, style: (d as any)._style || {}
      }));
      localStorage.setItem(`drawings_${symbol}`, JSON.stringify(storable));
      console.log(`💾 Drawings saved for ${symbol} (${storable.length} items)`);
    };

    manager.on('drawing:selected', (e: any) => {
      console.log('✅ Drawing SELECTED:', e.drawingId);
      currentSelectedIdRef.current = e.drawingId;
    });

    manager.on('drawing:deselected', () => {
      console.log('⚪ Drawing DESELECTED');
      currentSelectedIdRef.current = null;
    });

    manager.on('drawing:added', (e: any) => {
      console.log('➕ Drawing ADDED:', e.drawingId);
      saveDrawings();
    });
    
    manager.on('drawing:updated', () => {
      console.log('📝 Drawing UPDATED');
      saveDrawings();
    });

    manager.on('drawing:removed', (e: any) => {
      console.log('➖ Drawing REMOVED:', e.drawingId);
      saveDrawings();
    });

    // Expose for debugging
    if (typeof window !== 'undefined') {
      (window as any).drawingManager = manager;
    }

    const handleResize = () => chart.applyOptions({ width: containerRef.current?.clientWidth });
    window.addEventListener('resize', handleResize);

    const handleFocus = () => setIsFocused(true);
    const handleBlur = () => setIsFocused(false);

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousedown', handleFocus);
      container.addEventListener('mouseleave', handleBlur);
      
      // Manual Hit Testing to ensure selection works even if events fail
      container.addEventListener('click', (e: MouseEvent) => {
        if (!manager) return;
        
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const hit = manager.hitTest({ x, y });
        if (hit) {
          console.log('🎯 Manual HIT detected:', hit.id, hit.type);
          currentSelectedIdRef.current = hit.id;
          manager.selectDrawing(hit.id);
        }
      });
    }

    const bruteForceDelete = (id: string | null) => {
      let targetId = id || currentSelectedIdRef.current;
      
      if (!targetId) {
        console.warn('⚠️ No selected ID provided to delete. Searching internal drawings...');
        const allDrawings = manager.getAllDrawings();
        const found = allDrawings.find((d: any) => d._state === 'selected' || d.selected === true);
        if (found) {
          targetId = found.id;
        }
      }

      if (!targetId) {
        console.error('❌ Deletion failed: No drawing is currently selected.');
        return;
      }

      isDeletingRef.current = true;
      console.log('🚀 Executing selective deletion for:', targetId);
      
      try {
        const all = manager.getAllDrawings();
        const remaining = all.filter(d => d.id !== targetId);
        
        manager.clearAll();
        remaining.forEach(d => manager.addDrawing(d));
        
        currentSelectedIdRef.current = null;
        console.log('✨ Deletion complete. Remaining tools:', remaining.length);
      } finally {
        isDeletingRef.current = false;
        saveDrawings();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && currentSelectedIdRef.current) {
        bruteForceDelete(currentSelectedIdRef.current);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // نستخدم ref متاح برمجياً للوصول للمعرّف في useImperativeHandle
    const internalApi: any = {
      getSelected: () => currentSelectedIdRef.current,
      setSelected: (id: string | null) => { currentSelectedIdRef.current = id; },
      bruteForceDelete
    };
    (manager as any)._internalApi = internalApi;

    chart.subscribeCrosshairMove((param) => {
      if (onCrosshairMoveRef.current) {
        if (!param.time || param.point === undefined || !candlestickSeriesRef.current) {
          onCrosshairMoveRef.current(null);
          return;
        }
        const candle = param.seriesData.get(candlestickSeriesRef.current) as any;
        const volume = volumeSeriesRef.current ? param.seriesData.get(volumeSeriesRef.current) as any : null;
        onCrosshairMoveRef.current({ time: param.time, candle, volume: volume?.value });
      }
    });

    // إضافة البيانات الأولية فوراً لضمان عدم ظهور الرسم فارغاً
    if (data && data.length > 0) {
      candlestickSeries.setData(data.map(d => ({
        time: d.date, open: d.open, high: d.high, low: d.low, close: d.close,
      })) as any);

      volumeSeries.setData(data.map(d => ({
        time: d.date,
        value: d.volume,
        color: d.close >= d.open ? 'rgba(8, 153, 129, 0.4)' : 'rgba(242, 54, 69, 0.4)',
      })) as any);

      chart.timeScale().fitContent();
      
      // تطبيق الزووم المخصص (سنة واحدة) بعد قليل لضمان استقرار المكتبة
      setTimeout(() => {
        if (!chartRef.current) return;
        const visibleBars = 200;
        const lastIndex = data.length - 1;
        chartRef.current.timeScale().setVisibleLogicalRange({
          from: Math.max(0, lastIndex - visibleBars) as any,
          to: lastIndex as any,
        });
      }, 50);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      if (container) {
        container.removeEventListener('mousedown', handleFocus);
        container.removeEventListener('mouseleave', handleBlur);
      }
      manager.detach();
      chart.remove();
      chartRef.current = null;
      candlestickSeriesRef.current = null;
      volumeSeriesRef.current = null;
      overlaySeriesRefs.current = {};
    };
  }, [symbol, height]);

  // 2. تحديث البيانات (أهم خطوة لحل مشكلة عدم ظهور التاريخ)
  useEffect(() => {
    if (!chartRef.current || !candlestickSeriesRef.current || data.length === 0) return;

    candlestickSeriesRef.current.setData(data.map(d => ({
      time: d.date, open: d.open, high: d.high, low: d.low, close: d.close,
    })) as any);

    if (volumeSeriesRef.current) {
      volumeSeriesRef.current.setData(data.map(d => ({
        time: d.date,
        value: d.volume,
        color: d.close >= d.open ? 'rgba(8, 153, 129, 0.4)' : 'rgba(242, 54, 69, 0.4)',
      })) as any);
    }

    // إدارة المؤشرات الإضافية
    const chart = chartRef.current;
    
    // تنظيف المؤشرات القديمة
    if (overlaySeriesRefs.current) {
      Object.values(overlaySeriesRefs.current).forEach(s => {
        if (s && chartRef.current) {
          try {
            chartRef.current.removeSeries(s);
          } catch (e) {
            console.error('Error removing series:', e);
          }
        }
      });
    }
    overlaySeriesRefs.current = {};

    const addOverlay = (name: string, type: any, opts: any, dataArr: any[]) => {
      const s = chart.addSeries(type, opts);
      s.setData(dataArr);
      overlaySeriesRefs.current[name] = s;
    };

    if (overlays?.sma20?.length) addOverlay('sma20', LineSeries, { color: '#f59e0b', lineWidth: 2 }, overlays.sma20);
    if (overlays?.sma50?.length) addOverlay('sma50', LineSeries, { color: '#8b5cf6', lineWidth: 2 }, overlays.sma50);
    if (overlays?.sma200?.length) addOverlay('sma200', LineSeries, { color: '#ec4899', lineWidth: 2 }, overlays.sma200);
    if (overlays?.ema20?.length) addOverlay('ema20', LineSeries, { color: '#06b6d4', lineWidth: 2 }, overlays.ema20);
    
    if (overlays?.ema50?.length) addOverlay('ema50', LineSeries, { color: '#10b981', lineWidth: 2 }, overlays.ema50);
    
    if (overlays?.rsi?.length) {
      const rsi = chart.addSeries(LineSeries, { color: '#a855f7', lineWidth: 1, priceScaleId: 'rsi' });
      rsi.setData(overlays.rsi);
      overlaySeriesRefs.current['rsi'] = rsi;
      chart.priceScale('rsi').applyOptions({ scaleMargins: { top: 0.8, bottom: 0.1 } });
    }

    if (overlays?.macd?.length) {
      const macd = chart.addSeries(LineSeries, { color: '#2962FF', lineWidth: 1, priceScaleId: 'macd' });
      macd.setData(overlays.macd);
      overlaySeriesRefs.current['macd'] = macd;
      if (overlays.macdSignal) {
        const sig = chart.addSeries(LineSeries, { color: '#FF6D00', lineWidth: 1, priceScaleId: 'macd' });
        sig.setData(overlays.macdSignal);
        overlaySeriesRefs.current['macdSignal'] = sig;
      }
      chart.priceScale('macd').applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
    }

    if (overlays?.bbUpper?.length) {
      addOverlay('bbUpper', LineSeries, { color: 'rgba(34, 197, 94, 0.4)', lineWidth: 1 }, overlays.bbUpper);
      addOverlay('bbMiddle', LineSeries, { color: 'rgba(34, 197, 94, 0.8)', lineWidth: 1 }, overlays.bbMiddle!);
      addOverlay('bbLower', LineSeries, { color: 'rgba(34, 197, 94, 0.4)', lineWidth: 1 }, overlays.bbLower!);
    }

    if (data.length > 0) {
      // نستخدم fitContent أولاً لضمان وجود البيانات في النطاق
      chart.timeScale().fitContent();

      // ثم نقوم بالزووم على آخر سنة بتأخير بسيط لضمان استقرار الرسم
      requestAnimationFrame(() => {
        if (!chartRef.current) return;
        const visibleBars = 200;
        const lastIndex = data.length - 1;
        chartRef.current.timeScale().setVisibleLogicalRange({
          from: Math.max(0, lastIndex - visibleBars) as any,
          to: lastIndex as any,
        });
      });
    }
  }, [data, overlays]);

  // 3. إدارة الأدوات
  useEffect(() => {
    if (!chartRef.current || !drawingManagerRef.current) return;
    const container = containerRef.current!;
    const manager = drawingManagerRef.current;
    const chart = chartRef.current;
    
    pendingAnchorsRef.current = [];
    manager.removeDrawing(previewDrawingId);
    if (!activeDrawingTool) manager.deselectAll();
    container.style.cursor = activeDrawingTool ? 'crosshair' : 'default';

    const handleChartClick = (event: MouseEvent) => {
      const tool = activeDrawingTool ? getToolId(activeDrawingTool) : null;
      if (!tool || tool === 'cursor') return;

      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const time = chart.timeScale().coordinateToTime(x);
      const price = candlestickSeriesRef.current.coordinateToPrice(y);
      if (time === null || price === null) return;

      const anchor = { time, price };
      pendingAnchorsRef.current.push(anchor);

      const config = TOOL_CONFIG[tool] || { anchors: 2, color: '#2962ff' };
      if (pendingAnchorsRef.current.length >= config.anchors) {
        manager.removeDrawing(previewDrawingId);
        const id = `drawing-${Date.now()}`;
        const drawing = createDrawingInstance(tool, id, [...pendingAnchorsRef.current], { lineColor: config.color });
        if (drawing) {
          manager.addDrawing(drawing);
          manager.selectDrawing(drawing.id);
        }
        pendingAnchorsRef.current = [];
        if (onDrawingComplete) onDrawingComplete();
      } else {
        manager.removeDrawing(previewDrawingId);
        const previewAnchors = Array(config.anchors).fill({ ...anchor });
        const preview = createDrawingInstance(tool, previewDrawingId, previewAnchors, { 
          lineColor: config.color, lineDash: [4, 4], fillColor: config.color + '22'
        });
        if (preview) manager.addDrawing(preview);
      }
    };

    const handleChartMouseMove = (event: MouseEvent) => {
      const tool = activeDrawingTool ? getToolId(activeDrawingTool) : null;
      if (!tool || pendingAnchorsRef.current.length === 0) return;

      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const time = chart.timeScale().coordinateToTime(x);
      const price = candlestickSeriesRef.current.coordinateToPrice(y);
      if (time === null || price === null) return;

      const preview = manager.getDrawing(previewDrawingId);
      if (preview) {
        const config = TOOL_CONFIG[tool] || { anchors: 2 };
        for (let i = pendingAnchorsRef.current.length; i < config.anchors; i++) {
          preview.updateAnchor(i, { time, price });
        }
      }
    };

    container.addEventListener('click', handleChartClick);
    container.addEventListener('mousemove', handleChartMouseMove);

    return () => {
      container.removeEventListener('click', handleChartClick);
      container.removeEventListener('mousemove', handleChartMouseMove);
    };
  }, [activeDrawingTool]);

  // Live Updates
  useEffect(() => {
    if (!candlestickSeriesRef.current) return;
    const today = new Date().toISOString().split('T')[0];
    const syncedData = basePrices[symbol];
    const basePrice = syncedData ? syncedData.price : (data.length > 0 ? data[data.length - 1].close : 0);
    
    if (basePrice !== 0) {
      const pulseOffset = pulses[symbol] || 0;
      const livePrice = basePrice * (1 + pulseOffset);
      const lastDataPoint = data[data.length - 1];
      const isOpenNewBar = !lastDataPoint || lastDataPoint.date !== today;

      candlestickSeriesRef.current.update({
        time: today,
        open: isOpenNewBar ? livePrice : lastDataPoint.open,
        high: isOpenNewBar ? livePrice : Math.max(lastDataPoint.high, livePrice),
        low: isOpenNewBar ? livePrice : Math.min(lastDataPoint.low, livePrice),
        close: livePrice,
      } as any);
    }
  }, [lastTick, lastSync, symbol, basePrices, pulses]);

  useImperativeHandle(ref, () => ({
    removeSelected: () => {
      const manager = drawingManagerRef.current;
      if (manager && (manager as any)._internalApi) {
        const id = (manager as any)._internalApi.getSelected();
        if (id) {
          (manager as any)._internalApi.bruteForceDelete(id);
          (manager as any)._internalApi.setSelected(null);
        }
      }
    },
    clearAll: () => {
      if (drawingManagerRef.current) {
        drawingManagerRef.current.clearAll();
        localStorage.removeItem(`drawings_${symbol}`);
      }
    }
  }));

  return (
    <div 
      ref={containerRef} 
      className={`chart-main-container ${isFocused ? 'is-focused' : ''}`}
      style={{ width: '100%', height, position: 'relative' }} 
    >
      {!isFocused && (
        <div className="chart-interaction-overlay">
          <div className="overlay-badge">
            <MousePointer2 size={16} />
            <span>انقر للتفاعل بالرسم البياني</span>
          </div>
        </div>
      )}
      
      <style jsx>{`
        .chart-main-container {
          transition: border-color 0.3s;
        }
        .chart-interaction-overlay {
          position: absolute;
          inset: 0;
          background: rgba(19, 23, 34, 0.2);
          backdrop-filter: blur(1px);
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s;
        }
        .chart-interaction-overlay:hover {
          background: rgba(19, 23, 34, 0.4);
        }
        .overlay-badge {
          background: var(--accent-blue);
          color: white;
          padding: 8px 16px;
          border-radius: 30px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          font-weight: 700;
          box-shadow: 0 4px 15px rgba(0,0,0,0.3);
          pointer-events: none;
        }
        .chart-main-container.is-focused {
          /* No overlay when focused */
        }
      `}</style>
    </div>
  );
});

const CandlestickChart = memo(CandlestickChartInner);
export default CandlestickChart;
