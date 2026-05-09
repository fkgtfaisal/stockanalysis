'use client';

import React, { useState } from 'react';
import { X, Bell, ChevronUp, ChevronDown } from 'lucide-react';
import { createAlert } from '@/lib/actions';
import toast from 'react-hot-toast';

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  stock: {
    id: number;
    symbol: string;
    nameAr: string;
  };
  currentPrice: number;
  onSuccess: () => void;
}

export default function AlertModal({ isOpen, onClose, stock, currentPrice, onSuccess }: AlertModalProps) {
  const [targetPrice, setTargetPrice] = useState(currentPrice.toFixed(2));
  const [condition, setCondition] = useState<'ABOVE' | 'BELOW'>(
    parseFloat(targetPrice) > currentPrice ? 'ABOVE' : 'BELOW'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createAlert({
        stockId: stock.id,
        targetPrice,
        condition,
        note: `تنبيه مخصص لسهم ${stock.nameAr}`
      });
      toast.success('تم ضبط التنبيه بنجاح 🔔');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error('فشل في ضبط التنبيه');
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
              <Bell size={20} color="var(--accent-blue)" />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16 }}>ضبط تنبيه سعري</h3>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>{stock.symbol} - {stock.nameAr}</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="price-input-group">
            <label>السعر المستهدف (ر.س)</label>
            <input 
              type="number" 
              step="0.01" 
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              required
              className="premium-input"
              autoFocus
            />
          </div>

          <div className="condition-selector">
            <label>يتم التنبيه عندما يكون السعر:</label>
            <div className="condition-tabs">
              <button 
                type="button" 
                className={`condition-tab ${condition === 'ABOVE' ? 'active green' : ''}`}
                onClick={() => setCondition('ABOVE')}
              >
                <ChevronUp size={16} /> أعلى من
              </button>
              <button 
                type="button" 
                className={`condition-tab ${condition === 'BELOW' ? 'active red' : ''}`}
                onClick={() => setCondition('BELOW')}
              >
                <ChevronDown size={16} /> أقل من
              </button>
            </div>
          </div>

          <div className="price-info-hint">
            السعر الحالي: <strong>{currentPrice.toFixed(2)} ر.س</strong>
          </div>

          <button 
            type="submit" 
            className="btn-primary-large" 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'جاري الحفظ...' : 'تأكيد التنبيه'}
          </button>
        </form>
      </div>

      <style jsx>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal-content {
          width: 100%;
          max-width: 400px;
          border-radius: 20px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0,0,0,0.5);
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
        .price-input-group {
          margin-bottom: 24px;
        }
        .price-input-group label {
          display: block;
          font-size: 13px;
          color: var(--text-secondary);
          margin-bottom: 10px;
        }
        .premium-input {
          width: 100%;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 16px;
          color: white;
          font-size: 24px;
          font-weight: 700;
          text-align: center;
          outline: none;
          transition: border-color 0.2s;
        }
        .premium-input:focus {
          border-color: var(--accent-blue);
        }
        .condition-selector label {
          display: block;
          font-size: 13px;
          color: var(--text-secondary);
          margin-bottom: 10px;
        }
        .condition-tabs {
          display: flex;
          gap: 10px;
        }
        .condition-tab {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 12px;
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: 10px;
          color: var(--text-secondary);
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }
        .condition-tab.active.green {
          border-color: var(--green-primary);
          color: var(--green-primary);
          background: rgba(8, 153, 129, 0.1);
        }
        .condition-tab.active.red {
          border-color: var(--red-primary);
          color: var(--red-primary);
          background: rgba(242, 54, 69, 0.1);
        }
        .price-info-hint {
          margin: 20px 0;
          text-align: center;
          font-size: 13px;
          color: var(--text-secondary);
        }
        .btn-primary-large {
          width: 100%;
          padding: 16px;
          background: var(--accent-blue);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s;
        }
        .btn-primary-large:hover {
          background: var(--accent-blue-hover);
        }
        .btn-primary-large:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
