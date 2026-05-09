'use client';

import React from 'react';
import type { PortfolioHolding } from '@/lib/portfolio-engine';

interface PortfolioAllocationChartProps {
  holdings: PortfolioHolding[];
}

export default function PortfolioAllocationChart({ holdings }: PortfolioAllocationChartProps) {
  const total = holdings.reduce((sum, h) => sum + h.marketValue, 0);
  
  // ألوان للقطاعات
  const colors = [
    'var(--accent-blue)', 
    '#7c3aed', 
    '#089981', 
    '#f23645', 
    '#ffb700',
    '#ec4899',
    '#06b6d4',
    '#8b5cf6'
  ];

  if (total === 0) return null;

  let currentAngle = 0;
  const radius = 35;
  const center = 50;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="allocation-chart-container">
      <div className="chart-wrapper">
        <svg viewBox="0 0 100 100" className="donut-svg">
          {holdings.map((h, i) => {
            const percentage = h.marketValue / total;
            const strokeDasharray = `${percentage * circumference} ${circumference}`;
            const rotation = currentAngle;
            currentAngle += percentage * 360;

            return (
              <circle
                key={h.symbol}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={colors[i % colors.length]}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                transform={`rotate(${rotation - 90} ${center} ${center})`}
                className="donut-segment"
              >
                <title>{h.nameAr}: {(percentage * 100).toFixed(1)}%</title>
              </circle>
            );
          })}
          <circle cx={center} cy={center} r={radius - 10} fill="var(--bg-card)" />
          <text x={center} y={center - 2} textAnchor="middle" fill="var(--text-muted)" fontSize="6" fontWeight="700">توزيع الأصول</text>
          <text x={center} y={center + 6} textAnchor="middle" fill="var(--text-primary)" fontSize="8" fontWeight="800">100%</text>
        </svg>
      </div>

      <div className="chart-legend">
        {holdings.slice(0, 5).map((h, i) => (
          <div key={h.symbol} className="legend-item">
            <div className="legend-dot" style={{ backgroundColor: colors[i % colors.length] }}></div>
            <span className="legend-name">{h.symbol}</span>
            <span className="legend-perc">{((h.marketValue / total) * 100).toFixed(1)}%</span>
          </div>
        ))}
        {holdings.length > 5 && (
          <div className="legend-item">
            <div className="legend-dot" style={{ backgroundColor: '#4c525e' }}></div>
            <span className="legend-name">أخرى</span>
            <span className="legend-perc">{((holdings.slice(5).reduce((s, h) => s + h.marketValue, 0) / total) * 100).toFixed(1)}%</span>
          </div>
        )}
      </div>

      <style jsx>{`
        .allocation-chart-container {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 10px;
        }
        .chart-wrapper {
          width: 140px;
          height: 140px;
        }
        .donut-svg {
          width: 100%;
          height: 100%;
        }
        .donut-segment {
          transition: stroke-width 0.3s, opacity 0.3s;
          cursor: pointer;
        }
        .donut-segment:hover {
          stroke-width: 14;
          opacity: 0.8;
        }
        .chart-legend {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
        }
        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 2px;
        }
        .legend-name {
          color: var(--text-secondary);
          font-weight: 600;
          flex: 1;
        }
        .legend-perc {
          color: var(--text-primary);
          font-weight: 700;
        }
      `}</style>
    </div>
  );
}
