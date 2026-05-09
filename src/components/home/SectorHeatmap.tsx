'use client';

import Link from 'next/link';

interface SectorPerf {
  id: string;
  name: string;
  change: number;
}

interface SectorHeatmapProps {
  sectors: SectorPerf[];
}

export default function SectorHeatmap({ sectors }: SectorHeatmapProps) {
  // دالة لتحديد لون الخلفية بناءً على نسبة التغير
  const getBackgroundColor = (change: number) => {
    const absChange = Math.min(Math.abs(change) * 20, 100); // زيادة الحدة للوضوح
    if (change > 0) return `rgba(8, 153, 129, ${0.1 + (absChange / 100) * 0.9})`;
    if (change < 0) return `rgba(242, 54, 69, ${0.1 + (absChange / 100) * 0.9})`;
    return 'var(--bg-tertiary)';
  };

  return (
    <div className="card heatmap-card" style={{ height: '100%' }}>
      <div className="card-header" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
        <h3 className="card-title" style={{ fontSize: 13 }}>خريطة أداء القطاعات</h3>
      </div>
      <div className="card-body heatmap-body">
        <div className="sector-grid">
          {sectors.map((sector) => (
            <Link 
              key={sector.id} 
              href={`/screener?sector=${encodeURIComponent(sector.name)}`}
              className="sector-tile"
              style={{ backgroundColor: getBackgroundColor(sector.change), textDecoration: 'none' }}
            >
              <div className="sector-tile-name">{sector.name}</div>
              <div className={`sector-tile-change ${sector.change >= 0 ? 'positive' : 'negative'}`}>
                {sector.change >= 0 ? '+' : ''}{sector.change.toFixed(2)}%
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
