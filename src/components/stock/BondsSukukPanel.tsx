'use client';

import React, { useState, useEffect } from 'react';
import { fetchBondRecords } from '@/lib/actions';
import { Shield, Clock, Landmark, DollarSign, ExternalLink } from 'lucide-react';

interface BondsSukukPanelProps {
  stockId: number;
  stockSymbol: string;
}

export default function BondsSukukPanel({ stockId, stockSymbol }: BondsSukukPanelProps) {
  const [bonds, setBonds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBondRecords(stockId).then(data => {
      setBonds(data);
      setLoading(false);
    });
  }, [stockId]);

  if (loading) return <div className="loading-state">جاري تحميل بيانات السندات...</div>;

  if (bonds.length === 0) {
    return (
      <div className="empty-state">
        <Landmark size={48} />
        <h3>لا توجد صكوك أو سندات مدرجة حالياً</h3>
        <p>لم يتم العثور على أدوات دين نشطة مرتبطة بهذا السهم في قاعدة البيانات.</p>
      </div>
    );
  }

  return (
    <div className="bonds-panel-container fade-in">
      <div className="panel-header-desc">
        <Landmark size={20} />
        <h2>السندات والصكوك (Bonds & Sukuk)</h2>
        <p>أدوات الدين الصادرة عن الشركة والمدرجة في الأسواق المحلية والعالمية.</p>
      </div>

      <div className="bonds-table-wrapper">
        <table className="terminal-table bonds-table">
          <thead>
            <tr>
              <th>الرمز</th>
              <th>النوع</th>
              <th>العائد (Yield %)</th>
              <th>القيمة (Price %)</th>
              <th>الكوبون</th>
              <th>الاستحقاق</th>
              <th>المبلغ القائم</th>
              <th>التصنيف</th>
            </tr>
          </thead>
          <tbody>
            {bonds.map((bond) => (
              <tr key={bond.id}>
                <td className="bond-sym">
                  <div className="flex-row">
                    <span>{bond.symbol}</span>
                    <ExternalLink size={12} className="sub-icon" />
                  </div>
                </td>
                <td>
                  <span className={`bond-type-badge ${bond.type?.toLowerCase()}`}>
                    {bond.type === 'Sukuk' ? 'صكوك' : 'سندات'}
                  </span>
                </td>
                <td className="val-bright">{bond.yield ? `${parseFloat(bond.yield).toFixed(2)}%` : '—'}</td>
                <td>{bond.price ? `${parseFloat(bond.price).toFixed(2)}%` : '—'}</td>
                <td>{bond.coupon ? `${parseFloat(bond.coupon).toFixed(2)}%` : '—'}</td>
                <td className="maturity-cell">
                  <div className="flex-row">
                    <Clock size={14} />
                    <span>{bond.maturityDate}</span>
                  </div>
                </td>
                <td>{bond.outstandingAmount}</td>
                <td>
                  <div className="ratings-cluster">
                    {bond.ratingSP && <span className="rating sp">S&P: {bond.ratingSP}</span>}
                    {bond.ratingFitch && <span className="rating fitch">Fitch: {bond.ratingFitch}</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bonds-infocards">
        <div className="info-card-lite">
          <Shield size={20} className="icon" />
          <div>
            <h4>لماذا تتبع الصكوك؟</h4>
            <p>تعتبر كلفة الدين (Yield) مؤشراً قوياً على الثقة الائتمانية للشركة. انخفاض العائد يعني ثقة عالية من المستثمرين.</p>
          </div>
        </div>
        <div className="info-card-lite">
          <Clock size={20} className="icon" />
          <div>
            <h4>تاريخ الاستحقاق</h4>
            <p>تتم مراقبة فترات الاستحقاق لمعرفة الضغوط المالية المستقبلية المترتبة على سداد الديون أو إعادة التمويل.</p>
          </div>
        </div>
      </div>

      <style jsx>{`
        .bonds-panel-container {
          padding: 20px 0;
        }
        .panel-header-desc {
          margin-bottom: 25px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 15px;
        }
        .panel-header-desc h2 {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 1.5rem;
          margin-bottom: 5px;
          color: var(--text-primary);
        }
        .panel-header-desc p {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        .bonds-table-wrapper {
          background: rgba(255, 255, 255, 0.02);
          border-radius: 12px;
          border: 1px solid var(--border-color);
          overflow: hidden;
          margin-bottom: 30px;
        }
        .bonds-table {
          width: 100%;
          border-collapse: collapse;
        }
        .bonds-table th {
          background: rgba(0, 0, 0, 0.3);
          color: var(--text-secondary);
          text-align: right;
          padding: 15px;
          font-weight: 500;
          font-size: 0.85rem;
          border-bottom: 1px solid var(--border-color);
        }
        .bonds-table td {
          padding: 15px;
          border-bottom: 1px solid var(--border-color);
          font-size: 0.95rem;
        }
        .bond-sym {
          font-family: var(--font-mono);
          font-weight: 600;
          color: var(--blue-primary);
        }
        .val-bright {
          color: var(--green-primary);
          font-weight: 600;
        }
        .bond-type-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 700;
        }
        .bond-type-badge.sukuk {
          background: rgba(16, 185, 129, 0.15);
          color: #10b981;
        }
        .bond-type-badge.bond {
          background: rgba(59, 130, 246, 0.15);
          color: #3b82f6;
        }
        .maturity-cell .flex-row {
          color: var(--orange-primary);
          gap: 8px;
        }
        .ratings-cluster {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .rating {
          font-size: 0.75rem;
          background: rgba(255, 255, 255, 0.05);
          padding: 2px 6px;
          border-radius: 3px;
          width: fit-content;
        }
        .sub-icon {
          opacity: 0.5;
          margin-right: 5px;
        }
        .flex-row {
          display: flex;
          align-items: center;
        }
        .bonds-infocards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .info-card-lite {
          background: rgba(255, 255, 255, 0.03);
          padding: 15px;
          border-radius: 10px;
          display: flex;
          gap: 15px;
          border: 1px solid var(--border-color);
        }
        .info-card-lite .icon {
          color: var(--blue-primary);
          flex-shrink: 0;
        }
        .info-card-lite h4 {
          margin: 0 0 5px 0;
          font-size: 0.95rem;
        }
        .info-card-lite p {
          margin: 0;
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }
        .loading-state, .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px;
          color: var(--text-secondary);
          text-align: center;
        }
        .empty-state h3 {
          color: var(--text-primary);
          margin: 15px 0 5px 0;
        }
      `}</style>
    </div>
  );
}
