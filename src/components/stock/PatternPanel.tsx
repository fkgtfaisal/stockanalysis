'use client';

import React, { useMemo } from 'react';
import { analyzePatterns, type PatternAnalysis, type DetectedPattern, type SupportResistance } from '@/lib/indicators/pattern-engine';
import { TrendingUp, TrendingDown, Minus, Shield, Target, Eye, Zap } from 'lucide-react';
import type { DailyPrice } from '@/lib/data/seed-data';

interface Props {
  prices: DailyPrice[];
}

const signalConfig = {
  bullish: { label: 'صعودي', color: 'var(--green-primary)', bg: 'rgba(8, 153, 129, 0.12)', icon: TrendingUp },
  bearish: { label: 'هبوطي', color: 'var(--red-primary)', bg: 'rgba(242, 54, 69, 0.12)', icon: TrendingDown },
  neutral: { label: 'محايد', color: 'var(--text-secondary)', bg: 'rgba(120, 123, 134, 0.12)', icon: Minus },
};

const strengthLabels: Record<string, string> = { strong: 'قوي', moderate: 'متوسط', weak: 'ضعيف' };
const categoryLabels: Record<string, string> = { candlestick: 'شموع يابانية', chart: 'نموذج سعري', level: 'مستوى فني' };

export default function PatternPanel({ prices }: Props) {
  const analysis = useMemo(() => analyzePatterns(prices), [prices]);
  const lastClose = prices[prices.length - 1]?.close || 0;

  return (
    <div className="pattern-panel">
      {/* Summary Header */}
      <div className="pattern-summary-row">
        <div className="summary-box bullish-box">
          <TrendingUp size={20} />
          <div className="sb-content">
            <span className="sb-count">{analysis.summary.bullish}</span>
            <span className="sb-label">إشارات صعودية</span>
          </div>
        </div>
        <div className="summary-box bearish-box">
          <TrendingDown size={20} />
          <div className="sb-content">
            <span className="sb-count">{analysis.summary.bearish}</span>
            <span className="sb-label">إشارات هبوطية</span>
          </div>
        </div>
        <div className="summary-box neutral-box">
          <Minus size={20} />
          <div className="sb-content">
            <span className="sb-count">{analysis.summary.neutral}</span>
            <span className="sb-label">إشارات محايدة</span>
          </div>
        </div>
        <div className="summary-box verdict-box">
          <Zap size={20} />
          <div className="sb-content">
            <span className="sb-count verdict-text">
              {analysis.summary.bullish > analysis.summary.bearish ? 'اتجاه صعودي' : analysis.summary.bearish > analysis.summary.bullish ? 'اتجاه هبوطي' : 'محايد'}
            </span>
            <span className="sb-label">الحكم العام</span>
          </div>
        </div>
      </div>

      <div className="pattern-grid">
        {/* Patterns List */}
        <div className="patterns-column">
          <div className="section-header">
            <Eye size={16} />
            <span>النماذج المكتشفة ({analysis.patterns.length})</span>
          </div>

          {analysis.patterns.length === 0 ? (
            <div className="empty-patterns">
              <Eye size={40} strokeWidth={1} />
              <p>لم يتم اكتشاف نماذج فنية واضحة في الفترة الأخيرة</p>
            </div>
          ) : (
            <div className="patterns-list">
              {analysis.patterns.map((pattern) => {
                const config = signalConfig[pattern.signal];
                const Icon = config.icon;
                return (
                  <div key={pattern.id} className="pattern-card">
                    <div className="pc-header">
                      <div className="pc-signal-badge" style={{ background: config.bg, color: config.color }}>
                        <Icon size={14} />
                        <span>{config.label}</span>
                      </div>
                      <span className="pc-category">{categoryLabels[pattern.category]}</span>
                    </div>
                    <div className="pc-body">
                      <h4 className="pc-name-ar">{pattern.nameAr}</h4>
                      <span className="pc-name-en">{pattern.nameEn}</span>
                      <p className="pc-desc">{pattern.description}</p>
                    </div>
                    <div className="pc-footer">
                      <div className="pc-meta">
                        <span className="pc-date">{pattern.date}</span>
                        <span className="pc-strength">{strengthLabels[pattern.strength]}</span>
                      </div>
                      <div className="pc-reliability">
                        <div className="reliability-bar">
                          <div className="reliability-fill" style={{ width: `${pattern.reliability}%`, background: config.color }} />
                        </div>
                        <span className="reliability-text">{pattern.reliability}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Support & Resistance */}
        <div className="sr-column">
          <div className="section-header">
            <Shield size={16} />
            <span>مستويات الدعم والمقاومة</span>
          </div>

          {analysis.supportResistance.length === 0 ? (
            <div className="empty-patterns small">
              <Target size={32} strokeWidth={1} />
              <p>لا توجد مستويات واضحة</p>
            </div>
          ) : (
            <div className="sr-list">
              <div className="sr-price-ruler">
                {analysis.supportResistance.map((level, i) => {
                  const isRes = level.type === 'resistance';
                  const dist = ((level.price - lastClose) / lastClose * 100).toFixed(1);
                  return (
                    <div key={i} className={`sr-level-card ${level.type}`}>
                      <div className="sr-level-left">
                        <div className={`sr-type-dot ${level.type}`} />
                        <span className="sr-type-label">{isRes ? 'مقاومة' : 'دعم'}</span>
                      </div>
                      <div className="sr-level-center">
                        <span className="sr-price">{level.price.toFixed(2)}</span>
                        <span className={`sr-dist ${isRes ? 'up' : 'down'}`}>{isRes ? '+' : ''}{dist}%</span>
                      </div>
                      <div className="sr-level-right">
                        <div className="sr-touches">
                          {Array.from({ length: Math.min(level.strength, 5) }).map((_, j) => (
                            <div key={j} className={`touch-dot ${level.type}`} />
                          ))}
                        </div>
                        <span className="sr-touch-label">{level.strength} لمسات</span>
                      </div>
                    </div>
                  );
                })}

                {/* خط السعر الحالي */}
                <div className="current-price-marker">
                  <div className="cpm-line" />
                  <span className="cpm-label">السعر الحالي: {lastClose.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .pattern-panel { padding: 24px; display: flex; flex-direction: column; gap: 24px; }

        .pattern-summary-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .summary-box { display: flex; align-items: center; gap: 14px; padding: 18px 20px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; }
        .bullish-box { border-right: 3px solid var(--green-primary); color: var(--green-primary); }
        .bearish-box { border-right: 3px solid var(--red-primary); color: var(--red-primary); }
        .neutral-box { border-right: 3px solid var(--text-secondary); color: var(--text-secondary); }
        .verdict-box { border-right: 3px solid var(--accent-blue); color: var(--accent-blue); background: rgba(41, 98, 255, 0.05); }
        .sb-content { display: flex; flex-direction: column; }
        .sb-count { font-size: 22px; font-weight: 900; }
        .sb-label { font-size: 11px; color: var(--text-secondary); font-weight: 600; }
        .verdict-text { font-size: 16px; }

        .pattern-grid { display: grid; grid-template-columns: 1fr 360px; gap: 24px; }

        .section-header { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 800; color: var(--text-secondary); text-transform: uppercase; margin-bottom: 16px; border-right: 3px solid var(--accent-blue); padding-right: 12px; }

        .empty-patterns { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 20px; color: var(--text-secondary); text-align: center; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; }
        .empty-patterns.small { padding: 40px 20px; }
        .empty-patterns p { margin-top: 12px; font-size: 13px; }

        .patterns-list { display: flex; flex-direction: column; gap: 12px; }
        .pattern-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; transition: all 0.2s; }
        .pattern-card:hover { border-color: var(--border-light); box-shadow: 0 4px 16px rgba(0,0,0,0.3); transform: translateY(-1px); }
        .pc-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1px solid rgba(255,255,255,0.03); }
        .pc-signal-badge { display: flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; }
        .pc-category { font-size: 11px; color: var(--text-muted); font-weight: 600; }
        .pc-body { padding: 14px 16px; }
        .pc-name-ar { font-size: 16px; font-weight: 800; color: #fff; margin-bottom: 2px; }
        .pc-name-en { font-size: 12px; color: var(--text-secondary); font-weight: 500; display: block; margin-bottom: 8px; }
        .pc-desc { font-size: 13px; color: var(--text-secondary); line-height: 1.6; }
        .pc-footer { display: flex; justify-content: space-between; align-items: center; padding: 10px 16px; background: rgba(255,255,255,0.015); }
        .pc-meta { display: flex; gap: 16px; font-size: 11px; color: var(--text-muted); }
        .pc-date { font-family: 'Geist Mono', monospace; }
        .pc-strength { font-weight: 700; }
        .pc-reliability { display: flex; align-items: center; gap: 8px; }
        .reliability-bar { width: 60px; height: 4px; background: rgba(255,255,255,0.05); border-radius: 2px; overflow: hidden; }
        .reliability-fill { height: 100%; border-radius: 2px; transition: width 0.3s; }
        .reliability-text { font-size: 11px; color: var(--text-secondary); font-weight: 700; }

        .sr-column { }
        .sr-list { display: flex; flex-direction: column; gap: 8px; }
        .sr-price-ruler { display: flex; flex-direction: column; gap: 8px; position: relative; }
        .sr-level-card { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 10px; transition: all 0.2s; }
        .sr-level-card:hover { border-color: var(--border-light); }
        .sr-level-card.resistance { border-right: 3px solid var(--red-primary); }
        .sr-level-card.support { border-right: 3px solid var(--green-primary); }
        .sr-level-left { display: flex; align-items: center; gap: 8px; }
        .sr-type-dot { width: 8px; height: 8px; border-radius: 50%; }
        .sr-type-dot.resistance { background: var(--red-primary); box-shadow: 0 0 6px rgba(242,54,69,0.4); }
        .sr-type-dot.support { background: var(--green-primary); box-shadow: 0 0 6px rgba(8,153,129,0.4); }
        .sr-type-label { font-size: 12px; font-weight: 700; color: var(--text-secondary); }
        .sr-level-center { display: flex; flex-direction: column; align-items: center; }
        .sr-price { font-size: 16px; font-weight: 900; color: #fff; font-family: 'Geist Mono', monospace; }
        .sr-dist { font-size: 11px; font-weight: 700; }
        .sr-dist.up { color: var(--red-primary); }
        .sr-dist.down { color: var(--green-primary); }
        .sr-level-right { display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .sr-touches { display: flex; gap: 3px; }
        .touch-dot { width: 6px; height: 6px; border-radius: 50%; }
        .touch-dot.resistance { background: var(--red-primary); }
        .touch-dot.support { background: var(--green-primary); }
        .sr-touch-label { font-size: 10px; color: var(--text-muted); }

        .current-price-marker { display: flex; align-items: center; gap: 12px; padding: 8px 16px; margin-top: 4px; }
        .cpm-line { flex: 1; height: 1px; background: repeating-linear-gradient(90deg, var(--accent-blue) 0, var(--accent-blue) 6px, transparent 6px, transparent 12px); }
        .cpm-label { font-size: 11px; color: var(--accent-blue); font-weight: 700; white-space: nowrap; }

        @media (max-width: 1100px) {
          .pattern-summary-row { grid-template-columns: repeat(2, 1fr); }
          .pattern-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
