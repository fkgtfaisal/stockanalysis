'use client';

import React, { useState, useMemo } from 'react';
import { runBacktest, StrategyType, BacktestResult } from '@/lib/indicators/backtest-engine';
import { TrendingUp, TrendingDown, Target, Activity, Play, RefreshCcw } from 'lucide-react';

interface Props {
  prices: any[];
}

export default function BacktestPanel({ prices }: Props) {
  const [strategyType, setStrategyType] = useState<StrategyType>('RSI');
  const [params, setParams] = useState({
    fastPeriod: 14,
    slowPeriod: 50,
    buyThreshold: 30,
    sellThreshold: 70,
    multiplier: 3
  });
  const [result, setResult] = useState<BacktestResult | null>(null);

  const handleRun = () => {
    const res = runBacktest(prices, {
      type: strategyType,
      ...params
    });
    setResult(res);
  };

  return (
    <div className="backtest-panel">
      <div className="backtest-grid">
        {/* Settings Column */}
        <div className="backtest-settings">
          <div className="card-header-simple">إعدادات الاستراتيجية</div>
          <div className="settings-form">
            <div className="form-group">
              <label>الاستراتيجية</label>
              <select value={strategyType} onChange={(e) => setStrategyType(e.target.value as StrategyType)}>
                <option value="RSI">Relative Strength Index (RSI)</option>
                <option value="SMA_CROSSOVER">تقاطع المتوسطات المتحركة (SMA)</option>
                <option value="EMA_CROSSOVER">تقاطع المتوسطات المتحركة (EMA)</option>
                <option value="MACD">تقارب/تباعد المتوسطات (MACD)</option>
                <option value="BOLLINGER_BANDS">بولينجر باندز (Bollinger Bands)</option>
                <option value="SUPERTREND">سوبر تريند (SuperTrend)</option>
                <option value="WILLIAMS_R">ويليامز (Williams %R)</option>
              </select>
            </div>

            {(strategyType === 'RSI' || strategyType === 'WILLIAMS_R') && (
              <>
                <div className="form-group">
                  <label>{strategyType === 'RSI' ? 'فترة RSI' : 'فترة ويليامز'}</label>
                  <input type="number" value={params.fastPeriod} onChange={(e) => setParams({...params, fastPeriod: parseInt(e.target.value)})} />
                </div>
                <div className="form-group">
                  <label>مستوى الشراء (Buy)</label>
                  <input type="number" value={params.buyThreshold} onChange={(e) => setParams({...params, buyThreshold: parseInt(e.target.value)})} />
                </div>
                <div className="form-group">
                  <label>مستوى البيع (Sell)</label>
                  <input type="number" value={params.sellThreshold} onChange={(e) => setParams({...params, sellThreshold: parseInt(e.target.value)})} />
                </div>
              </>
            )}

            {(strategyType === 'SMA_CROSSOVER' || strategyType === 'EMA_CROSSOVER') && (
              <>
                <div className="form-group">
                  <label>المتوسط السريع</label>
                  <input type="number" value={params.fastPeriod} onChange={(e) => setParams({...params, fastPeriod: parseInt(e.target.value)})} />
                </div>
                <div className="form-group">
                  <label>المتوسط البطيء</label>
                  <input type="number" value={params.slowPeriod} onChange={(e) => setParams({...params, slowPeriod: parseInt(e.target.value)})} />
                </div>
              </>
            )}

            {strategyType === 'MACD' && (
              <>
                <div className="form-group">
                  <label>المتوسط السريع (12)</label>
                  <input type="number" value={params.fastPeriod} onChange={(e) => setParams({...params, fastPeriod: parseInt(e.target.value)})} />
                </div>
                <div className="form-group">
                  <label>المتوسط البطيء (26)</label>
                  <input type="number" value={params.slowPeriod} onChange={(e) => setParams({...params, slowPeriod: parseInt(e.target.value)})} />
                </div>
                <div className="form-group">
                  <label>خط الإشارة (9)</label>
                  <input type="number" value={params.sellThreshold} onChange={(e) => setParams({...params, sellThreshold: parseInt(e.target.value)})} />
                </div>
              </>
            )}

            {strategyType === 'BOLLINGER_BANDS' && (
              <>
                <div className="form-group">
                  <label>فترة المتوسط (20)</label>
                  <input type="number" value={params.fastPeriod} onChange={(e) => setParams({...params, fastPeriod: parseInt(e.target.value)})} />
                </div>
              </>
            )}

            {strategyType === 'SUPERTREND' && (
              <>
                <div className="form-group">
                  <label>فترة ATR (10)</label>
                  <input type="number" value={params.fastPeriod} onChange={(e) => setParams({...params, fastPeriod: parseInt(e.target.value)})} />
                </div>
                <div className="form-group">
                  <label>المضاعف (Multiplier 3)</label>
                  <input type="number" step="0.1" value={params.multiplier || 3} onChange={(e) => setParams({...params, multiplier: parseFloat(e.target.value)})} />
                </div>
              </>
            )}

            <button className="btn-run-backtest" onClick={handleRun}>
              <Play size={16} /> تشغيل الاختبار
            </button>
          </div>
        </div>

        {/* Results Column */}
        <div className="backtest-results">
          {!result ? (
            <div className="empty-results">
              <RefreshCcw size={48} className="icon-pulse" />
              <p>قم باختيار الاستراتيجية والضغط على "تشغيل" لرؤية النتائج</p>
            </div>
          ) : (
            <div className="results-content fade-in">
              <div className="metrics-grid">
                <div className="metric-box highlight">
                  <div className="m-label">إجمالي العائد</div>
                  <div className={`m-value ${result.totalReturn >= 0 ? 'up' : 'down'}`}>
                    {result.totalReturn.toFixed(2)}%
                  </div>
                </div>
                <div className="metric-box">
                  <div className="m-label">نسبة النجاح</div>
                  <div className="m-value">{result.winRate.toFixed(1)}%</div>
                </div>
                <div className="metric-box">
                  <div className="m-label">عدد الصفقات</div>
                  <div className="m-value">{result.totalTrades}</div>
                </div>
                <div className="metric-box">
                  <div className="m-label">أداء السهم (Buy & Hold)</div>
                  <div className="m-value">{result.benchmarkReturn.toFixed(2)}%</div>
                </div>
              </div>

              <div className="trades-log">
                <div className="log-header">سجل العمليات الأخير</div>
                <div className="log-items">
                  {result.trades.slice(-5).reverse().map((t, i) => (
                    <div key={i} className={`log-item ${t.type.toLowerCase()}`}>
                       <span className="log-type">{t.type === 'BUY' ? 'شراء' : 'بيع'}</span>
                       <span className="log-date">{t.date}</span>
                       <span className="log-price">{t.price.toFixed(2)} ريال</span>
                       {t.profitPercent !== undefined && (
                         <span className={`log-profit ${t.profitPercent >= 0 ? 'up' : 'down'}`}>
                           {t.profitPercent >= 0 ? '+' : ''}{t.profitPercent.toFixed(2)}%
                         </span>
                       )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .backtest-panel { padding: 24px; }
        .backtest-grid { display: grid; grid-template-columns: 300px 1fr; gap: 24px; }
        .backtest-settings { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px; }
        .card-header-simple { font-weight: 800; color: var(--text-secondary); margin-bottom: 20px; font-size: 13px; text-transform: uppercase; }
        .settings-form { display: flex; flex-direction: column; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 8px; }
        .form-group label { font-size: 12px; color: var(--text-secondary); }
        .form-group select, .form-group input { 
          background: var(--bg-tertiary); 
          border: 1px solid var(--border-color); 
          padding: 10px; 
          border-radius: 8px; 
          color: white; 
          font-family: inherit;
        }
        .btn-run-backtest { 
          margin-top: 10px;
          background: var(--accent-blue); 
          color: white; 
          border: none; 
          padding: 12px; 
          border-radius: 8px; 
          cursor: pointer; 
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s;
        }
        .btn-run-backtest:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(41, 98, 255, 0.3); }

        .backtest-results { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; min-height: 400px; display: flex; align-items: center; justify-content: center; }
        .empty-results { text-align: center; color: var(--text-secondary); }
        .icon-pulse { animation: pulse 2s infinite; margin-bottom: 16px; opacity: 0.3; }
        @keyframes pulse { 0% { transform: scale(1); opacity: 0.1; } 50% { transform: scale(1.1); opacity: 0.3; } 100% { transform: scale(1); opacity: 0.1; } }

        .results-content { width: 100%; height: 100%; padding: 24px; display: flex; flex-direction: column; gap: 24px; }
        .metrics-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .metric-box { background: rgba(255,255,255,0.03); padding: 16px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.05); }
        .metric-box.highlight { background: rgba(41, 98, 255, 0.05); border-color: rgba(41, 98, 255, 0.2); }
        .m-label { font-size: 11px; color: var(--text-secondary); margin-bottom: 8px; }
        .m-value { font-size: 20px; font-weight: 900; }
        
        .trades-log { display: flex; flex-direction: column; gap: 12px; }
        .log-header { font-weight: 800; font-size: 13px; color: var(--text-secondary); }
        .log-items { display: flex; flex-direction: column; gap: 8px; }
        .log-item { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: rgba(255,255,255,0.02); border-radius: 8px; font-size: 13px; }
        .log-item.buy { border-right: 3px solid var(--green-primary); }
        .log-item.sell { border-right: 3px solid var(--red-primary); }
        .log-type { font-weight: 800; }
        .log-date { color: var(--text-secondary); }
        .log-profit.up { color: var(--green-primary); }
        .log-profit.down { color: var(--red-primary); }
        
        .up { color: var(--green-primary); }
        .down { color: var(--red-primary); }
      `}</style>
    </div>
  );
}
