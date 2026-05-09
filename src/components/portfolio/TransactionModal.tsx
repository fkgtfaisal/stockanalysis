'use client';

import React, { useState } from 'react';
import { X, Wallet, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { addTransaction } from '@/lib/actions';
import toast from 'react-hot-toast';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  stocks: any[];
  onSuccess: () => void;
}

export default function TransactionModal({ isOpen, onClose, stocks, onSuccess }: TransactionModalProps) {
  const [selectedStockId, setSelectedStockId] = useState('');
  const [type, setType] = useState<'BUY' | 'SELL'>('BUY');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [fees, setFees] = useState('0');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStockId || !quantity || !price) return;

    setIsSubmitting(true);
    try {
      const res = await addTransaction({
        stockId: parseInt(selectedStockId),
        type,
        quantity,
        price,
        fees,
      });

      if (res) {
        toast.success('تم تسجيل العملية بنجاح');
        onSuccess();
        onClose();
        // Reset form
        setSelectedStockId('');
        setQuantity('');
        setPrice('');
        setFees('0');
      }
    } catch (error) {
      toast.error('فشل في تسجيل العملية');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay fade-in" onClick={onClose}>
      <div className="modal-content glass-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="icon-circle">
              <Wallet size={20} color="var(--accent-blue)" />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16 }}>تسجيل عملية محفظة</h3>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>أضف صفقاتك يدوياً لتتبع الأداء</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label>الشركة / السهم</label>
            <select 
              value={selectedStockId} 
              onChange={e => setSelectedStockId(e.target.value)} 
              required
              className="premium-select"
            >
              <option value="">-- اختر السهم --</option>
              {stocks.map(s => (
                <option key={s.id} value={s.id}>{s.symbol} - {s.nameAr}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>نوع العملية</label>
            <div className="type-tabs">
              <button 
                type="button" 
                className={`type-tab ${type === 'BUY' ? 'active buy' : ''}`}
                onClick={() => setType('BUY')}
              >
                <TrendingUp size={16} /> شراء (دخول)
              </button>
              <button 
                type="button" 
                className={`type-tab ${type === 'SELL' ? 'active sell' : ''}`}
                onClick={() => setType('SELL')}
              >
                <TrendingDown size={16} /> بيع (خروج)
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>الكمية</label>
              <input 
                type="number" 
                step="any" 
                value={quantity} 
                onChange={e => setQuantity(e.target.value)} 
                required 
                className="premium-input-small"
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>السعر (ر.س)</label>
              <input 
                type="number" 
                step="any" 
                value={price} 
                onChange={e => setPrice(e.target.value)} 
                required 
                className="premium-input-small"
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="form-group">
            <label>العمولات والرسوم (اختياري)</label>
            <input 
              type="number" 
              step="any" 
              value={fees} 
              onChange={e => setFees(e.target.value)} 
              className="premium-input-small"
              placeholder="0.00"
            />
          </div>

          <div className="disclaimer-hint">
            <Info size={14} />
            تأكد من إدخال البيانات بدقة لحساب الأرباح والخسائر بشكل صحيح.
          </div>

          <button 
            type="submit" 
            className="btn-primary-gradient" 
            style={{ width: '100%', padding: '16px', marginTop: 10 }}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'جاري الحفظ...' : 'حفظ العملية'}
          </button>
        </form>
      </div>

      <style jsx>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal-content {
          width: 100%;
          max-width: 480px;
          border-radius: 20px;
          overflow: hidden;
        }
        .modal-header {
          padding: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-color);
        }
        .icon-circle {
          width: 40px;
          height: 40px;
          background: rgba(41, 98, 255, 0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .modal-body {
          padding: 24px;
        }
        .form-group {
          margin-bottom: 20px;
        }
        .form-group label {
          display: block;
          font-size: 13px;
          color: var(--text-secondary);
          margin-bottom: 8px;
        }
        .premium-select, .premium-input-small {
          width: 100%;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: 10px;
          padding: 12px;
          color: white;
          font-size: 14px;
          outline: none;
        }
        .premium-select:focus, .premium-input-small:focus {
          border-color: var(--accent-blue);
        }
        .type-tabs {
          display: flex;
          gap: 10px;
        }
        .type-tab {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px;
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: 10px;
          color: var(--text-secondary);
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }
        .type-tab.active.buy {
          border-color: var(--green-primary);
          color: var(--green-primary);
          background: rgba(8, 153, 129, 0.1);
        }
        .type-tab.active.sell {
          border-color: var(--red-primary);
          color: var(--red-primary);
          background: rgba(242, 54, 69, 0.1);
        }
        .form-row {
          display: flex;
          gap: 16px;
        }
        .disclaimer-hint {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          color: var(--text-muted);
          padding: 12px;
          background: rgba(255,255,255,0.02);
          border-radius: 8px;
          margin-bottom: 20px;
        }
      `}</style>
    </div>
  );
}
