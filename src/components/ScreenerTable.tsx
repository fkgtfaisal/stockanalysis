'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ChevronUp, ChevronDown, Activity, TrendingUp, TrendingDown, Target, Search, Shield } from 'lucide-react';

interface ScreenerItem {
  id: number;
  symbol: string;
  nameAr: string;
  sector: string;
  price: number;
  changePercent: number;
  complianceStatus: 'compliant' | 'mixed' | 'non_compliant' | null;
  summary: any;
}

interface Props {
  items: ScreenerItem[];
  activeFilter?: string;
}

export default function ScreenerTable({ items, activeFilter = 'all' }: Props) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const sortedItems = useMemo(() => {
    let sortableItems = [...items];
    
    // Quick Strategy Filtering
    if (activeFilter === 'rsi_oversold') {
      sortableItems = sortableItems.filter(item => (item.summary?.indicators?.rsi14 || 100) < 30);
    } else if (activeFilter === 'strong_buy') {
      sortableItems = sortableItems.filter(item => item.summary?.overallRating === 'STRONG_BUY');
    } else if (activeFilter === 'top_gainers') {
      sortableItems = sortableItems.filter(item => item.changePercent > 0);
      sortableItems.sort((a, b) => b.changePercent - a.changePercent);
    } else if (activeFilter === 'sharia_compliant') {
      sortableItems = sortableItems.filter(item => item.complianceStatus === 'compliant');
    }

    // Manual Search Filtering
    if (searchTerm) {
      sortableItems = sortableItems.filter(item => 
        item.nameAr.includes(searchTerm) || 
        item.symbol.includes(searchTerm)
      );
    }

    // Sorting
    if (sortConfig !== null) {
      sortableItems.sort((a: any, b: any) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        
        // Handle nested summary values
        if (sortConfig.key === 'rsi') {
          aVal = a.summary?.indicators?.rsi14 || 0;
          bVal = b.summary?.indicators?.rsi14 || 0;
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [items, sortConfig, searchTerm]);

  const requestSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="screener-container">
      <div className="screener-header-actions">
        <div className="search-box-premium">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="بحث عن سهم أو رمز..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="items-count">
          عدد الشركات: <strong>{sortedItems.length}</strong>
        </div>
      </div>

      <div className="table-wrapper premium-scroll glass-card">
        <table className="premium-table">
          <thead>
            <tr>
              <th onClick={() => requestSort('symbol')}>الرمز <SortIcon config={sortConfig} k="symbol" /></th>
              <th onClick={() => requestSort('nameAr')}>الشركة <SortIcon config={sortConfig} k="nameAr" /></th>
              <th onClick={() => requestSort('price')}>السعر <SortIcon config={sortConfig} k="price" /></th>
              <th onClick={() => requestSort('changePercent')}>التغيير % <SortIcon config={sortConfig} k="changePercent" /></th>
              <th onClick={() => requestSort('rsi')}>مؤشر RSI <SortIcon config={sortConfig} k="rsi" /></th>
              <th>التقييم الفني</th>
              <th onClick={() => requestSort('sector')}>القطاع <SortIcon config={sortConfig} k="sector" /></th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sortedItems.map((item) => {
              const rsi = item.summary?.indicators?.rsi14;
              const rating = item.summary?.overallRating;
              
              return (
                <tr key={item.id} className="table-row-hover">
                  <td className="font-bold">{item.symbol}</td>
                  <td>
                    <Link href={`/stock/${item.symbol}`} className="stock-link">
                      {item.nameAr}
                    </Link>
                    {item.complianceStatus === 'compliant' && (
                      <span className="mini-compliance-badge" title="نقي">
                        <Shield size={10} fill="currentColor" />
                      </span>
                    )}
                  </td>
                  <td className="font-mono">{item.price.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${item.changePercent >= 0 ? 'positive' : 'negative'}`}>
                      {item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%
                    </span>
                  </td>
                  <td>
                    <div className="rsi-cell">
                      <span className={`rsi-value ${rsi < 30 ? 'oversold' : rsi > 70 ? 'overbought' : ''}`}>
                        {rsi ? rsi.toFixed(1) : '—'}
                      </span>
                      {rsi && <div className="rsi-bar"><div className="rsi-progress" style={{ width: `${rsi}%` }}></div></div>}
                    </div>
                  </td>
                  <td>
                    <div className={`rating-badge ${rating}`}>
                      {getRatingLabel(rating)}
                    </div>
                  </td>
                  <td className="text-secondary text-sm">{item.sector}</td>
                  <td>
                    <Link href={`/stock/${item.symbol}`} className="btn-icon-sm">
                      <Activity size={16} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <style jsx>{`
        .screener-header-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          gap: 20px;
        }
        .search-box-premium {
          position: relative;
          flex: 1;
          max-width: 400px;
        }
        .search-box-premium input {
          width: 100%;
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 12px 12px 12px 45px;
          color: var(--text-primary);
          font-family: inherit;
        }
        .search-icon {
          position: absolute;
          left: 15px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-secondary);
        }
        .premium-table {
          width: 100%;
          border-collapse: collapse;
          text-align: right;
        }
        .premium-table th {
          padding: 16px;
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 13px;
          border-bottom: 1px solid var(--border-color);
          cursor: pointer;
          user-select: none;
        }
        .premium-table td {
          padding: 16px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          font-size: 14px;
        }
        .table-row-hover:hover {
          background: rgba(255,255,255,0.02);
        }
        .badge {
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 700;
        }
        .positive { background: rgba(16, 185, 129, 0.1); color: #10b981; }
        .negative { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
        
        .rating-badge {
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 800;
          display: inline-block;
          text-align: center;
          min-width: 80px;
        }
        .STRONG_BUY { background: #10b981; color: white; box-shadow: 0 0 10px rgba(16, 185, 129, 0.3); }
        .BUY { background: rgba(16, 185, 129, 0.2); color: #10b981; border: 1px solid #10b981; }
        .NEUTRAL { background: rgba(255, 255, 255, 0.1); color: var(--text-secondary); }
        .SELL { background: rgba(239, 68, 68, 0.2); color: #ef4444; border: 1px solid #ef4444; }
        .STRONG_SELL { background: #ef4444; color: white; box-shadow: 0 0 10px rgba(239, 68, 68, 0.3); }

        .rsi-cell {
          display: flex;
          flex-direction: column;
          gap: 4px;
          width: 80px;
        }
        .rsi-value { font-weight: 700; font-size: 12px; }
        .oversold { color: #10b981; }
        .overbought { color: #ef4444; }
        .rsi-bar { height: 3px; background: rgba(255,255,255,0.1); border-radius: 2px; overflow: hidden; }
        .rsi-progress { height: 100%; background: var(--accent-blue); }
        
        .stock-link {
          color: var(--text-primary);
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s;
        }
        .stock-link:hover { color: var(--accent-blue); }
        
        .btn-icon-sm {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(255,255,255,0.05);
          color: var(--text-secondary);
          transition: all 0.2s;
        }
        .btn-icon-sm:hover {
          background: var(--accent-blue);
          color: white;
        }

        .mini-compliance-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
          width: 16px;
          height: 16px;
          border-radius: 4px;
          margin-right: 6px;
          vertical-align: middle;
        }
      `}</style>
    </div>
  );
}

function SortIcon({ config, k }: { config: any, k: string }) {
  if (!config || config.key !== k) return <ChevronDown size={12} style={{ opacity: 0.3, marginRight: 4 }} />;
  return config.direction === 'asc' ? <ChevronUp size={12} className="text-accent" /> : <ChevronDown size={12} className="text-accent" />;
}

function getRatingLabel(rating: string) {
  switch(rating) {
    case 'STRONG_BUY': return 'شراء قوي';
    case 'BUY': return 'شراء';
    case 'SELL': return 'بيع';
    case 'STRONG_SELL': return 'بيع قوي';
    default: return 'محايد';
  }
}
