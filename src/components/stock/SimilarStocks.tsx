'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { usePricePulse } from '@/context/PriceContext';
import { type StockWithData } from '@/lib/data/seed-data';
import { getLocalizedStockName } from '@/lib/utils/localization';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SimilarStocksProps {
  currentSymbol: string;
  sectorId: number;
  stocks: StockWithData[];
}

export default function SimilarStocks({ currentSymbol, sectorId, stocks }: SimilarStocksProps) {
  const { pulses } = usePricePulse();

  const relatedStocks = useMemo(() => {
    return stocks.filter(s => s.sectorId === sectorId && s.symbol !== currentSymbol);
  }, [currentSymbol, sectorId, stocks]);

  if (relatedStocks.length === 0) return null;

  return (
    <div className="similar-stocks-section fade-in">
      <div className="section-header">
        <h2 className="section-title">الأشياء المماثلة</h2>
        <div className="scroll-controls">
          <button className="scroll-btn prev" onClick={() => {
            const el = document.getElementById('similar-carousel');
            if (el) el.scrollBy({ left: 200, behavior: 'smooth' });
          }}>
            <ChevronRight size={18} />
          </button>
          <button className="scroll-btn next" onClick={() => {
            const el = document.getElementById('similar-carousel');
            if (el) el.scrollBy({ left: -200, behavior: 'smooth' });
          }}>
            <ChevronLeft size={18} />
          </button>
        </div>
      </div>

      <div id="similar-carousel" className="similar-carousel">
        {relatedStocks.map(stock => {
          const pulse = pulses[stock.symbol] || 0;
          const isPositive = pulse >= 0;
          const basePrice = stock.latestPrice?.close || 0;
          const displayPrice = (basePrice * (1 + pulse)).toFixed(2);
          const displayChange = (pulse * 100).toFixed(2);

            const displayNameAr = getLocalizedStockName(stock.symbol, stock.nameAr);

            return (
              <Link 
                key={stock.symbol} 
                href={`/stock/${stock.symbol}`}
                className="similar-card"
              >
                <div className="card-top">
                  <div className="stock-logo-small">
                    {displayNameAr[0]}
                  </div>
                  <div className="stock-meta">
                    <span className="ticker">{stock.symbol}</span>
                    <span className="name">{displayNameAr}</span>
                  </div>
                </div>
              <div className="card-bottom">
                <div className="price-info">
                  <span className="price">{displayPrice}</span>
                  <span className="currency">ر.س</span>
                </div>
                <span className={`change ${isPositive ? 'positive' : 'negative'}`}>
                  {isPositive ? '+' : ''}{displayChange}%
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <style jsx>{`
        .similar-stocks-section {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid var(--border-color);
        }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .section-title {
          font-size: 18px;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }
        .scroll-controls {
          display: flex;
          gap: 8px;
        }
        .scroll-btn {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .scroll-btn:hover {
          background: var(--bg-hover);
          color: #fff;
          border-color: var(--accent-blue);
        }
        .similar-carousel {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          padding-bottom: 15px;
          scrollbar-width: none; /* Firefox */
          -ms-overflow-style: none;  /* IE and Edge */
        }
        .similar-carousel::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Opera */
        }
        .similar-card {
          min-width: 200px;
          max-width: 200px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 16px;
          text-decoration: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        .similar-card:hover {
          transform: translateY(-4px);
          border-color: var(--accent-blue);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
          background: var(--bg-tertiary);
        }
        .card-top {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }
        .stock-logo-small {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, var(--bg-tertiary), var(--bg-hover));
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          color: var(--accent-blue);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }
        .stock-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
          overflow: hidden;
        }
        .ticker {
          font-size: 13px;
          font-weight: 700;
          color: var(--text-primary);
        }
        .name {
          font-size: 11px;
          color: var(--text-secondary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .card-bottom {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
        }
        .price-info {
          display: flex;
          align-items: baseline;
          gap: 4px;
        }
        .price {
          font-size: 16px;
          font-weight: 700;
          color: var(--text-primary);
        }
        .currency {
          font-size: 10px;
          color: var(--text-secondary);
        }
        .change {
          font-size: 12px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
        }
        .change.positive { color: var(--green-primary); background: var(--green-light); }
        .change.negative { color: var(--red-primary); background: var(--red-light); }
      `}</style>
    </div>
  );
}
