'use client';

import { useState, useEffect, useMemo } from 'react';
import { fetchPortfolioTransactions, addTransaction, removeTransaction, fetchAllStocksData } from '@/lib/actions';
import { usePricePulse } from '@/context/PriceContext';
import { calculatePortfolioStatus, type PortfolioSummary } from '@/lib/portfolio-engine';
import type { StockWithData } from '@/lib/data/seed-data';
import { Plus, Trash2, TrendingUp, TrendingDown, PieChart, History, Wallet, X, ArrowUpRight, ArrowDownRight, Info } from 'lucide-react';
import PortfolioAllocationChart from '@/components/portfolio/PortfolioAllocationChart';
import TransactionModal from '@/components/portfolio/TransactionModal';

export default function PortfolioPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [allStocks, setAllStocks] = useState<StockWithData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<number>(0);

  const { basePrices, pulses } = usePricePulse();

  // جلب البيانات الأساسية
  const refreshData = async () => {
    const [txs, stocks] = await Promise.all([fetchPortfolioTransactions(), fetchAllStocksData()]);
    setTransactions(txs);
    setAllStocks(stocks);
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, []);

  useEffect(() => {
    setLastUpdate(Date.now());
  }, [pulses]);

  // دمج الأسعار الحقيقية مع النبضات المحلية
  const livePrices = useMemo(() => {
    const prices: Record<string, { price: number }> = {};
    Object.keys(basePrices).forEach(sym => {
      const pulse = pulses[sym] || 0;
      prices[sym] = { price: basePrices[sym].price * (1 + pulse) };
    });
    return prices;
  }, [basePrices, pulses]);

  // حساب حالة المحفظة
  const summary: PortfolioSummary = useMemo(() => {
    return calculatePortfolioStatus(transactions, livePrices);
  }, [transactions, livePrices]);

  const handleRemove = async (id: number) => {
    if (confirm('هل أنت متأكد من حذف هذه الصفقة؟')) {
      await removeTransaction(id);
      refreshData();
    }
  };

  if (loading) return <div className="loading-container">جاري تحميل المحفظة...</div>;

  return (
    <div className="portfolio-container fade-in">
      <header className="portfolio-header">
        <div className="header-info">
          <h1 className="page-title"><Wallet size={28} color="var(--accent-blue)" /> محفظة الاستثمار</h1>
          <p className="text-secondary" style={{ marginTop: 4 }}>تتبع صفقاتك وأداء استثماراتك في السوق السعودي بشكل احترافي</p>
        </div>
        <button className="btn-primary-gradient" style={{ padding: '12px 24px' }} onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> تسجيل عملية جديدة
        </button>
      </header>

      <div style={{ marginBottom: 24, padding: '12px 16px', background: 'rgba(255, 171, 0, 0.05)', border: '1px solid rgba(255, 171, 0, 0.1)', borderRadius: 12, fontSize: 13, color: '#ffb700', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Info size={20} />
          <span><strong>تنويه:</strong> هذه أداة تتبع تعليمية فقط ولا تنفذ صفقات حقيقية في السوق.</span>
      </div>

      {/* بطاقات الملخص */}
      <div className="summary-grid">
        <div className="card glass-card summary-card">
          <div className="summary-label">إجمالي القيمة السوقية</div>
          <div className="summary-value">{summary.totalMarketValue.toLocaleString()} <span className="currency">ر.س</span></div>
          <div className="pulse-dot active" style={{ position: 'absolute', top: 12, left: 12 }}></div>
        </div>
        <div className="card glass-card summary-card">
          <div className="summary-label">توزيع الأصول</div>
          <PortfolioAllocationChart holdings={summary.holdings} />
        </div>
        <div className={`card glass-card summary-card ${summary.totalUnrealizedPL >= 0 ? 'bull' : 'bear'}`}>
          <div className="summary-label">صافي الأرباح / الخسائر</div>
          <div className="summary-value" style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span>{summary.totalUnrealizedPL >= 0 ? '+' : ''}{summary.totalUnrealizedPL.toLocaleString()}</span>
            <small className="perc">({summary.totalUnrealizedPLPercent.toFixed(2)}%)</small>
          </div>
          {summary.totalUnrealizedPL >= 0 ? <TrendingUp className="icon" /> : <TrendingDown className="icon" />}
        </div>
      </div>

      <div className="portfolio-content-grid">
        {/* جدول الأسهم المملوكة */}
        <div className="card holdings-section">
          <div className="card-header">
            <h3 className="card-title"><PieChart size={18} /> الأسهم المملوكة حالياً</h3>
          </div>
          <div className="table-responsive">
            <table className="holding-table">
              <thead>
                <tr>
                  <th>الشركة</th>
                  <th>الكمية</th>
                  <th>متوسط التكلفة</th>
                  <th>السعر الحالي</th>
                  <th>قيمة السوق</th>
                  <th>الربح/الخسارة</th>
                </tr>
              </thead>
              <tbody>
                {summary.holdings.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>لا توجد أسهم في المحفظة حالياً. أضف أول صفقة لبدء التتبع.</td></tr>
                ) : (
                  summary.holdings.map(h => (
                    <tr key={h.symbol}>
                      <td>
                        <div className="symbol-cell">
                          <span className="symbol-ticker">{h.symbol}</span>
                          <span className="symbol-name">{h.nameAr}</span>
                        </div>
                      </td>
                      <td>{h.quantity.toLocaleString()}</td>
                      <td>{h.avgPrice.toFixed(2)}</td>
                      <td key={`${h.symbol}-${h.currentPrice}`}>
                        <div className={`live-price ${(pulses[h.symbol] || 0) > 0 ? 'price-update-up' : (pulses[h.symbol] || 0) < 0 ? 'price-update-down' : ''}`} style={{ padding: '4px 8px', borderRadius: 4, display: 'inline-block' }}>
                          {h.currentPrice.toFixed(2)}
                        </div>
                      </td>
                      <td>{h.marketValue.toLocaleString()}</td>
                      <td className={h.unrealizedPL >= 0 ? 'positive' : 'negative'} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ textAlign: 'right' }}>
                            <div>{h.unrealizedPL >= 0 ? '+' : ''}{h.unrealizedPL.toLocaleString()}</div>
                            <div style={{ fontSize: 10, opacity: 0.8 }}>({h.unrealizedPLPercent.toFixed(2)}%)</div>
                        </div>
                        {h.unrealizedPL >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* سجل العمليات الأخيرة */}
        <div className="card history-section">
          <div className="card-header">
            <h3 className="card-title"><History size={18} /> الأنشطة الأخيرة</h3>
          </div>
          <div className="history-list">
            {transactions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>لا يوجد تاريخ عمليات</div>
            ) : (
              transactions.slice(0, 10).map(({ transaction, stock }) => (
                <div key={transaction.id} className="history-item">
                  <div className={`type-tag ${transaction.type === 'BUY' ? 'buy' : 'sell'}`}>
                    {transaction.type === 'BUY' ? 'شراء' : 'بيع'}
                  </div>
                  <div className="item-details">
                    <div className="item-stock">{stock.nameAr} ({stock.symbol})</div>
                    <div className="item-meta">{new Date(transaction.tradeDate).toLocaleDateString('ar-SA')}</div>
                  </div>
                  <div className="item-stats">
                    <div className="item-qty">{parseFloat(transaction.quantity).toLocaleString()} سهم</div>
                    <div className="item-price">@{parseFloat(transaction.price).toFixed(2)}</div>
                  </div>
                  <button className="btn-icon btn-delete" onClick={() => handleRemove(transaction.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* مودال إضافة صفقة */}
      <TransactionModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        stocks={allStocks}
        onSuccess={refreshData}
      />

      <style jsx>{`
        .portfolio-container { padding: 30px; max-width: 1400px; margin: 0 auto; color: var(--text-primary); }
        .portfolio-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; }
        .page-title { display: flex; align-items: center; gap: 12px; margin-bottom: 4px; font-size: 28px; }
        .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
        .summary-card { padding: 24px; position: relative; overflow: hidden; }
        .summary-label { font-size: 13px; color: var(--text-muted); margin-bottom: 8px; }
        .summary-value { font-size: 24px; font-weight: 800; }
        .currency { font-size: 14px; font-weight: 400; margin-left: 4px; }
        .perc { margin-left: 8px; color: inherit; opacity: 0.8; }
        .summary-card .icon { position: absolute; right: 20px; bottom: 20px; opacity: 0.1; width: 60px; height: 60px; }
        .summary-card.bull { background: rgba(8, 153, 129, 0.05); border: 1px solid rgba(8, 153, 129, 0.2); color: var(--green-primary); }
        .summary-card.bear { background: rgba(242, 54, 69, 0.05); border: 1px solid rgba(242, 54, 69, 0.2); color: var(--red-primary); }

        .portfolio-content-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; }
        .holdings-section { overflow: hidden; }
        .holding-table { width: 100%; border-collapse: collapse; }
        .holding-table th { text-align: right; padding: 12px 16px; border-bottom: 1px solid var(--border-color); color: var(--text-muted); font-size: 12px; }
        .holding-table td { padding: 14px 16px; border-bottom: 1px solid var(--border-color); font-size: 14px; }
        .symbol-cell { display: flex; flex-direction: column; }
        .symbol-ticker { font-weight: 700; color: var(--accent-blue); }
        .symbol-name { font-size: 11px; color: var(--text-muted); }
        .live-price { font-weight: 700; }
        .positive { color: var(--green-primary); }
        .negative { color: var(--red-primary); }

        .history-list { display: flex; flex-direction: column; gap: 1px; background: var(--border-color); }
        .history-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--bg-primary); transition: background 0.2s; }
        .history-item:hover { background: var(--bg-tertiary); }
        .type-tag { font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px; text-transform: uppercase; width: 40px; text-align: center; }
        .type-tag.buy { background: rgba(8, 153, 129, 0.1); color: var(--green-primary); }
        .type-tag.sell { background: rgba(242, 54, 69, 0.1); color: var(--red-primary); }
        .item-details { flex: 1; }
        .item-stock { font-weight: 600; font-size: 13px; }
        .item-meta { font-size: 10px; color: var(--text-muted); }
        .item-qty { font-size: 12px; font-weight: 600; text-align: left; }
        .item-price { font-size: 11px; color: var(--text-muted); text-align: left; }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px); }
        .modal-content { width: 100%; max-width: 500px; padding: 0; overflow: hidden; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid var(--border-color); }
        .transaction-form { padding: 20px; }
        .form-group { margin-bottom: 20px; flex: 1; }
        .form-group label { display: block; font-size: 12px; color: var(--text-muted); margin-bottom: 8px; }
        .form-group select, .form-group input { width: 100%; padding: 12px; border-radius: 8px; background: var(--bg-tertiary); border: 1px solid var(--border-color); color: var(--text-primary); outline: none; }
        .form-row { display: flex; gap: 16px; }
        .toggle-group { display: flex; background: var(--bg-tertiary); border-radius: 8px; padding: 4px; border: 1px solid var(--border-color); }
        .toggle-group button { flex: 1; padding: 8px; border-radius: 6px; border: none; background: transparent; color: var(--text-muted); font-size: 12px; cursor: pointer; }
        .toggle-group button.active.buy { background: var(--green-primary); color: white; }
        .toggle-group button.active.sell { background: var(--red-primary); color: white; }
        
        .loading-container { height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--bg-primary); color: var(--text-muted); }
      `}</style>
    </div>
  );
}
