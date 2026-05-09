'use client';

import { useMemo } from 'react';
import type { TechnicalSummary, Rating } from '@/lib/indicators/technical-engine';

const RATING_LABELS: Record<Rating, string> = {
  STRONG_BUY: 'شراء قوي',
  BUY: 'شراء',
  NEUTRAL: 'حياد',
  SELL: 'بيع',
  STRONG_SELL: 'بيع قوي',
};

const RATING_ANGLES: Record<Rating, number> = {
  STRONG_SELL: -80,
  SELL: -45,
  NEUTRAL: 0,
  BUY: 45,
  STRONG_BUY: 80,
};

interface TechnicalGaugeProps {
  summary: TechnicalSummary;
  title?: string;
  height?: number;
}

export default function TechnicalGauge({ summary, title = 'التقييم الفني', height }: TechnicalGaugeProps) {
  const angle = RATING_ANGLES[summary.overallRating];

  const needleRotation = useMemo(() => {
    // حساب زاوية الإبرة بناء على نسب الشراء/البيع
    const total = summary.buyCount + summary.sellCount + summary.neutralCount;
    if (total === 0) return 0;
    
    const score = (summary.buyCount - summary.sellCount) / total;
    // تحويل من -1..1 إلى -90..90
    return score * 85;
  }, [summary]);

  return (
    <div className="gauge-container">
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16, fontFamily: 'var(--font-arabic)' }}>
        {title}
      </div>

      {/* العداد SVG */}
      <div className="gauge-wrapper">
        <svg viewBox="0 0 200 120" className="gauge-svg">
          {/* القوس الخلفي */}
          {/* بيع قوي */}
          <path d="M 20,100 A 80,80 0 0,1 52,38" fill="none" stroke="#f23645" strokeWidth="8" strokeLinecap="round" />
          {/* بيع */}
          <path d="M 55,36 A 80,80 0 0,1 82,20" fill="none" stroke="#ff6838" strokeWidth="8" strokeLinecap="round" />
          {/* حياد */}
          <path d="M 85,19 A 80,80 0 0,1 115,19" fill="none" stroke="#787b86" strokeWidth="8" strokeLinecap="round" />
          {/* شراء */}
          <path d="M 118,20 A 80,80 0 0,1 145,36" fill="none" stroke="#4caf50" strokeWidth="8" strokeLinecap="round" />
          {/* شراء قوي */}
          <path d="M 148,38 A 80,80 0 0,1 180,100" fill="none" stroke="#089981" strokeWidth="8" strokeLinecap="round" />

          {/* التسميات */}
          <text x="16" y="112" fill="#f23645" fontSize="8" fontWeight="600" fontFamily="Tajawal">بيع قوي</text>
          <text x="56" y="28" fill="#ff6838" fontSize="8" fontWeight="600" fontFamily="Tajawal">بيع</text>
          <text x="88" y="14" fill="#787b86" fontSize="8" fontWeight="600" fontFamily="Tajawal">حياد</text>
          <text x="130" y="28" fill="#4caf50" fontSize="8" fontWeight="600" fontFamily="Tajawal">شراء</text>
          <text x="148" y="112" fill="#089981" fontSize="8" fontWeight="600" fontFamily="Tajawal">شراء قوي</text>

          {/* الإبرة */}
          <g transform={`rotate(${needleRotation}, 100, 100)`}>
            <line x1="100" y1="100" x2="100" y2="30" stroke="var(--text-primary)" strokeWidth="2.5" strokeLinecap="round">
              <animate
                attributeName="y2"
                from="100"
                to="30"
                dur="0.6s"
                fill="freeze"
              />
            </line>
            <circle cx="100" cy="100" r="5" fill="var(--text-primary)" />
          </g>
        </svg>
      </div>

      {/* التقييم النصي */}
      <div className={`gauge-label ${summary.overallRating}`}>
        {RATING_LABELS[summary.overallRating]}
      </div>

      {/* الأرقام */}
      <div className="gauge-stats">
        <div className="gauge-stat">
          <div className="gauge-stat-value" style={{ color: 'var(--red-primary)' }}>{summary.sellCount}</div>
          <div className="gauge-stat-label">بيع</div>
        </div>
        <div className="gauge-stat">
          <div className="gauge-stat-value" style={{ color: 'var(--text-secondary)' }}>{summary.neutralCount}</div>
          <div className="gauge-stat-label">حياد</div>
        </div>
        <div className="gauge-stat">
          <div className="gauge-stat-value" style={{ color: 'var(--green-primary)' }}>{summary.buyCount}</div>
          <div className="gauge-stat-label">شراء</div>
        </div>
      </div>
    </div>
  );
}
