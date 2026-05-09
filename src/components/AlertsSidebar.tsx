'use client';

import React, { useState } from 'react';
import { useAlerts } from '@/context/AlertContext';
import { removeAlert, createAlert, fetchAllStocksData } from '@/lib/actions';
import { Bell, Trash2, Plus, X, ChevronUp, ChevronDown } from 'lucide-react';
import { getLocalizedStockName } from '@/lib/utils/localization';
import toast from 'react-hot-toast';

export default function AlertsSidebar() {
  const { alerts, refreshAlerts } = useAlerts();
  const [isAdding, setIsAdding] = useState(false);
  
  // حقول نموذج الإضافة
  const [stocks, setStocks] = useState<any[]>([]);
  const [selectedStockId, setSelectedStockId] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [condition, setCondition] = useState<'ABOVE' | 'BELOW'>('ABOVE');

  const handleOpenAdd = async () => {
    setIsAdding(true);
    if (stocks.length === 0) {
      const all = await fetchAllStocksData();
      setStocks(all);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStockId || !targetPrice) return;
    
    await createAlert({
      stockId: parseInt(selectedStockId),
      targetPrice,
      condition
    });
    
    toast.success('تم إنشاء التنبيه بنجاح');
    setIsAdding(false);
    setSelectedStockId('');
    setTargetPrice('');
    refreshAlerts();
  };

  const handleDelete = async (id: number) => {
    await removeAlert(id);
    toast.success('تم حذف التنبيه');
    refreshAlerts();
  };

  return (
    <div className="alerts-sidebar fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="watchlist-header">
        <h2 className="watchlist-title">تنبيهاتي النشطة <span className="tag">{alerts.length}</span></h2>
        <div className="actions">
          <button className="btn-icon" onClick={handleOpenAdd} title="إضافة تنبيه جديد"><Plus size={16} /></button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
        {alerts.length === 0 && !isAdding ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <Bell size={32} style={{ opacity: 0.2, margin: '0 auto 10px' }} />
            <div style={{ fontSize: 13 }}>لا توجد تنبيهات نشطة حالياً.</div>
            <button className="btn-primary" onClick={handleOpenAdd} style={{ marginTop: 16, fontSize: 12, padding: '6px 12px' }}>
              إنشاء تنبيه جديد
            </button>
          </div>
        ) : (
          alerts.map(({ alert, stock }) => (
            <div key={alert.id} className="alert-item">
              <div className="alert-symbol">
                {stock.symbol} 
                <span className="alert-name">{getLocalizedStockName(stock.symbol, stock.nameAr)}</span>
              </div>
              <div className="alert-details" style={{ color: alert.condition === 'ABOVE' ? 'var(--green-primary)' : 'var(--red-primary)' }}>
                {alert.condition === 'ABOVE' ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                <span style={{ fontSize: 13, fontWeight: 700 }}>{parseFloat(alert.targetPrice).toFixed(2)}</span>
              </div>
              <button className="btn-icon delete-btn" onClick={() => handleDelete(alert.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}

        {isAdding && (
          <div className="add-alert-form card" style={{ margin: 10, padding: 12, background: 'var(--bg-tertiary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>تنبيه جديد</div>
              <button className="btn-icon" onClick={() => setIsAdding(false)}><X size={14} /></button>
            </div>
            <form onSubmit={handleCreate}>
              <select 
                value={selectedStockId} 
                onChange={e => setSelectedStockId(e.target.value)} 
                required
                style={{ width: '100%', padding: '8px', marginBottom: 10, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'white', borderRadius: 4, outline: 'none' }}
              >
                <option value="">-- اختر السهم --</option>
                {stocks.map(s => (
                  <option key={s.id} value={s.id}>{s.symbol} - {s.nameAr}</option>
                ))}
              </select>

              <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                <button type="button" className={`condition-btn ${condition === 'ABOVE' ? 'active' : ''}`} onClick={() => setCondition('ABOVE')}>أكبر من ↗</button>
                <button type="button" className={`condition-btn ${condition === 'BELOW' ? 'active' : ''}`} onClick={() => setCondition('BELOW')}>أقل من ↘</button>
              </div>

              <input 
                type="number" 
                step="any" 
                placeholder="السعر المستهدف" 
                value={targetPrice} 
                onChange={e => setTargetPrice(e.target.value)} 
                required
                style={{ width: '100%', padding: '8px', marginBottom: 10, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'white', borderRadius: 4, outline: 'none' }}
              />

              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '8px' }}>حفظ التنبيه</button>
            </form>
          </div>
        )}
      </div>

      <style jsx>{`
        .alert-item {
          display: flex;
          align-items: center;
          padding: 12px 16px;
          border-bottom: 1px solid var(--border-color);
          position: relative;
        }
        .alert-item:hover { background: rgba(255,255,255,0.02); }
        .alert-symbol { font-weight: 700; color: var(--accent-blue); display: flex; flex-direction: column; width: 50%; }
        .alert-name { font-size: 10px; color: var(--text-muted); font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100px; }
        .alert-details { font-size: 12px; flex: 1; text-align: left; }
        .delete-btn { opacity: 0; color: var(--red-primary); position: absolute; left: 16px; background: var(--bg-primary); }
        .alert-item:hover .delete-btn { opacity: 1; }
        
        .condition-btn { flex: 1; padding: 6px; border-radius: 4px; border: 1px solid var(--border-color); background: transparent; color: var(--text-secondary); cursor: pointer; font-size: 12px; }
        .condition-btn.active { border-color: var(--accent-blue); color: var(--accent-blue); background: rgba(41, 98, 255, 0.1); }
      `}</style>
    </div>
  );
}
