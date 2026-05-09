'use client';

import React from 'react';
import { StockWithData } from '@/lib/data/seed-data';
import { DollarSign, Percent, TrendingUp, BarChart4, PieChart, Activity } from 'lucide-react';

interface FinancialsTerminalProps {
  stock: StockWithData;
}

export default function FinancialsTerminal({ stock }: FinancialsTerminalProps) {
  const f = stock.fundamentals;
  
  if (!f) return <div style={{ padding: 40, textAlign: 'center' }}>البيانات المالية غير متوفرة لهذا السهم حالياً.</div>;

  return (
    <div className="financials-terminal-container fade-in">
      {/* Key Ratios - Premium Grid */}
      <div className="ratios-grid">
        <div className="ratio-card">
          <DollarSign size={20} className="icon" />
          <div className="ratio-info">
            <span className="label">القيمة السوقية</span>
            <span className="value">{f.marketCap.toFixed(2)} مليار ر.س</span>
          </div>
        </div>
        
        <div className="ratio-card">
          <Activity size={20} className="icon" />
          <div className="ratio-info">
            <span className="label">مكرر الأرباح (P/E)</span>
            <span className="value">{f.peRatio || '—'}</span>
          </div>
        </div>

        <div className="ratio-card">
          <Percent size={20} className="icon" />
          <div className="ratio-info">
            <span className="label">عائد التوزيع</span>
            <span className="value">{f.dividendYield}%</span>
          </div>
        </div>

        <div className="ratio-card">
          <TrendingUp size={20} className="icon" />
          <div className="ratio-info">
            <span className="label">ربحية السهم (EPS)</span>
            <span className="value">{f.eps} ر.س</span>
          </div>
        </div>

        <div className="ratio-card">
          <PieChart size={20} className="icon" />
          <div className="ratio-info">
            <span className="label">معامل بيتا</span>
            <span className="value">{f.beta}</span>
          </div>
        </div>

        <div className="ratio-card">
          <BarChart4 size={20} className="icon" />
          <div className="ratio-info">
            <span className="label">عدد الأسهم</span>
            <span className="value">{(f.marketCap / (stock.dailyPrices[0]?.close || 1)).toFixed(2)} مليار</span>
          </div>
        </div>
      </div>

      <div className="financial-sections-grid">
        {/* Statistics Table */}
        <div className="table-card">
          <h3 className="section-title">بيانات الدخل (قيمة تقديرية)</h3>
          <div className="table-row">
            <span>الإيرادات السنوية</span>
            <span className="bold">{(f.marketCap * 0.15).toFixed(2)} مليار</span>
          </div>
          <div className="table-row">
            <span>صافي الدخل</span>
            <span className="bold">{(f.marketCap * 0.04).toFixed(2)} مليار</span>
          </div>
          <div className="table-row">
            <span>هامش الربح</span>
            <span className="bold green">26.4%</span>
          </div>
          <div className="table-row">
            <span>النمو السنوي</span>
            <span className="bold green">+8.2%</span>
          </div>
        </div>

        {/* Balance Sheet Summary */}
        <div className="table-card">
          <h3 className="section-title">الميزانية العمومية</h3>
          <div className="table-row">
            <span>إجمالي الأصول</span>
            <span className="bold">{(f.marketCap * 1.8).toFixed(2)} مليار</span>
          </div>
          <div className="table-row">
            <span>إجمالي الالتزامات</span>
            <span className="bold">{(f.marketCap * 1.2).toFixed(2)} مليار</span>
          </div>
          <div className="table-row">
            <span>حقوق المساهمين</span>
            <span className="bold">{(f.marketCap * 0.6).toFixed(2)} مليار</span>
          </div>
          <div className="table-row">
            <span>القيمة الدفترية</span>
            <span className="bold">{(f.marketCap * 0.6 * 10 / (f.marketCap / 10)).toFixed(2)} ر.س</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        .financials-terminal-container {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 32px;
        }
        .ratios-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 20px;
        }
        .ratio-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.2s ease;
        }
        .ratio-card:hover {
          border-color: var(--accent-blue);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }
        .ratio-card .icon {
          color: var(--accent-blue);
          opacity: 0.8;
        }
        .ratio-info {
          display: flex;
          flex-direction: column;
        }
        .ratio-info .label {
          font-size: 11px;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 4px;
        }
        .ratio-info .value {
          font-size: 18px;
          font-weight: 800;
          color: var(--text-primary);
        }

        .financial-sections-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        .table-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 24px;
        }
        .section-title {
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 20px;
          color: var(--accent-blue);
          border-right: 3px solid var(--accent-blue);
          padding-right: 12px;
        }
        .table-row {
          display: flex;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          font-size: 14px;
        }
        .table-row:last-child { border-bottom: none; }
        .bold { font-weight: 700; color: var(--text-primary); }
        .green { color: var(--green-primary); }

        @media (max-width: 900px) {
          .financial-sections-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
