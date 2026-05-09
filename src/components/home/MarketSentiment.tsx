'use client';

import { useMemo } from 'react';

interface MarketSentimentProps {
  score: number; // 0 to 100
}

export default function MarketSentiment({ score }: MarketSentimentProps) {
  const rotation = useMemo(() => {
    // درجة الدوران للإبرة (من -90 إلى 90 درجة)
    return (score / 100) * 180 - 90;
  }, [score]);

  const getStatus = () => {
    if (score >= 80) return { text: 'تفاؤل مفرط', color: '#089981' };
    if (score >= 60) return { text: 'تفاؤل', color: '#089981' };
    if (score >= 40) return { text: 'حياد', color: '#787b86' };
    if (score >= 20) return { text: 'تشاؤم', color: '#f23645' };
    return { text: 'تشاؤم مفرط', color: '#f23645' };
  };

  const status = getStatus();

  return (
    <div className="card glass-card sentiment-card">
      <div className="card-header" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
        <h3 className="card-title" style={{ fontSize: 13 }}>نبض السوق السعودي</h3>
      </div>
      <div className="card-body sentiment-body">
        <div className="gauge-container">
          <svg viewBox="0 0 200 120" className="sentiment-gauge">
            {/* الخلفية التدريجية */}
            <defs>
              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f23645" />
                <stop offset="50%" stopColor="#787b86" />
                <stop offset="100%" stopColor="#089981" />
              </linearGradient>
            </defs>
            <path 
              d="M20,100 A80,80 0 0,1 180,100" 
              fill="none" 
              stroke="var(--bg-tertiary)" 
              strokeWidth="12" 
              strokeLinecap="round"
            />
            <path 
              d="M20,100 A80,80 0 0,1 180,100" 
              fill="none" 
              stroke="url(#gaugeGradient)" 
              strokeWidth="12" 
              strokeLinecap="round"
              strokeDasharray="251.32" 
              strokeDashoffset={251.32 - (score / 100) * 251.32}
              style={{ transition: 'stroke-dashoffset 1s ease-out' }}
            />
            
            {/* الإبرة */}
            <g transform={`rotate(${rotation}, 100, 100)`} style={{ transition: 'transform 1s ease-out' }}>
              <line x1="100" y1="100" x2="100" y2="40" stroke="var(--text-primary)" strokeWidth="3" strokeLinecap="round" />
              <circle cx="100" cy="100" r="6" fill="var(--text-primary)" />
            </g>
          </svg>
          
          <div className="sentiment-score-overlay">
            <span className="sentiment-status" style={{ color: status.color }}>{status.text}</span>
            <span className="sentiment-value">{score}</span>
          </div>
        </div>
        
        <div className="sentiment-legend">
          <span>خوف</span>
          <span>حياد</span>
          <span>طمع</span>
        </div>
      </div>
    </div>
  );
}
