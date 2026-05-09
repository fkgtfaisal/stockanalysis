'use client';

import { useEffect, useRef } from 'react';
import { createChart, ColorType, AreaSeries, type IChartApi, type ISeriesApi } from 'lightweight-charts';

interface TrendingChartProps {
  data: { time: string; value: number }[];
  title: string;
  change: number;
  changePercent: number;
  height?: number;
}

export default function TrendingChart({ data, title, change, changePercent, height = 340 }: TrendingChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (!containerRef.current || data.length === 0) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#787b86',
        fontFamily: 'Inter, Tajawal, sans-serif',
        fontSize: 11,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: '#1e222d' },
      },
      crosshair: {
        mode: 0,
        vertLine: { color: '#2962ff', width: 1, style: 2 },
        horzLine: { visible: false },
      },
      rightPriceScale: {
        visible: true,
        borderColor: 'transparent',
        scaleMargins: { top: 0.2, bottom: 0.2 },
      },
      timeScale: {
        visible: true,
        borderColor: 'transparent',
        fixLeftEdge: true,
        fixRightEdge: true,
      },
      handleScroll: false,
      handleScale: false,
      width: containerRef.current.clientWidth,
      height,
    });

    const isPositive = change >= 0;
    const color = isPositive ? '#089981' : '#f23645';

    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor: color,
      topColor: color + '33',
      bottomColor: color + '00',
      lineWidth: 2,
      crosshairMarkerVisible: true,
      priceLineVisible: false,
    });

    areaSeries.setData(data);
    chart.timeScale().fitContent();

    chartRef.current = chart;

    const handleResize = () => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [data, change, height]);

  return (
    <div className="card hero-chart-card">
      <div className="card-header" style={{ padding: '16px 20px', border: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h2 className="card-title" style={{ fontSize: 20 }}>{title}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600 }}>
            <span style={{ color: change >= 0 ? 'var(--green-primary)' : 'var(--red-primary)' }}>
              {change >= 0 ? '+' : ''}{change.toLocaleString()}
            </span>
            <span style={{ 
              padding: '2px 6px', 
              borderRadius: 4, 
              fontSize: 12,
              backgroundColor: change >= 0 ? 'var(--green-light)' : 'var(--red-light)',
              color: change >= 0 ? 'var(--green-primary)' : 'var(--red-primary)' 
            }}>
              {change >= 0 ? '+' : ''}{changePercent.toFixed(2)}%
            </span>
          </div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Market Summary</div>
      </div>
      <div ref={containerRef} style={{ width: '100%', position: 'relative' }} />
    </div>
  );
}
