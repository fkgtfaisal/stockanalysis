'use client';

import { useState, useEffect, useRef } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { fetchAllStocksData } from '@/lib/actions';
import type { StockWithData } from '@/lib/data/seed-data';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<StockWithData[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [allStocks, setAllStocks] = useState<StockWithData[]>([]);
  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchAllStocksData(1).then(setAllStocks);
    
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length > 0) {
      const q = query.toLowerCase().trim();
      const filtered = allStocks.filter(s => 
        s.symbol.toLowerCase().includes(q) || 
        s.nameAr.includes(q) || 
        s.nameEn.toLowerCase().includes(q) ||
        s.ticker.toLowerCase().includes(q)
      ).slice(0, 8);
      setResults(filtered);
      setIsOpen(true);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, [query, allStocks]);

  const handleSelect = (symbol: string) => {
    router.push(`/stock/${symbol}`);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div className="search-container" ref={searchRef}>
      <SearchIcon className="search-icon" size={18} />
      <input
        type="text"
        className="search-input"
        placeholder="ابحث عن سهم... (مثلاً: 2222)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => query.trim().length > 0 && setIsOpen(true)}
      />
      {query && (
        <button 
          onClick={() => setQuery('')}
          style={{ position: 'absolute', left: 40, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <X size={14} />
        </button>
      )}

      {isOpen && results.length > 0 && (
        <div className="search-results fade-in">
          {results.map((s) => (
            <div 
              key={s.id} 
              className="search-result-item"
              onClick={() => handleSelect(s.symbol)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontWeight: 700, color: 'var(--accent-blue)', minWidth: 45 }}>{s.symbol}</span>
                <span style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-arabic)' }}>{s.nameAr}</span>
              </div>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{s.sector.nameAr}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
