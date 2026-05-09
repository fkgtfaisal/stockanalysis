'use client';

import React from 'react';
import Link from 'next/link';
import { Newspaper, TrendingUp, AlertCircle, Building2, ChevronLeft } from 'lucide-react';
import { NEWS_DATA } from '@/lib/data/news';

export default function MarketNews() {
  const getIcon = (type: string) => {
    switch (type) {
      case 'corporate': return <Building2 size={14} />;
      case 'alert': return <AlertCircle size={14} color="var(--apple-orange)" />;
      default: return <TrendingUp size={14} />;
    }
  };

  return (
    <div className="card news-card">
      <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
        <h3 className="card-title" style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Newspaper size={16} /> آخر أخبار السوق
        </h3>
        <span style={{ fontSize: 11, color: 'var(--accent-blue)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
          المزيد <ChevronLeft size={12} />
        </span>
      </div>
      <div className="card-body" style={{ padding: 0 }}>
        {NEWS_DATA.map((item) => (
          <Link key={item.id} href={`/news/${item.id}`} className="news-item-link" style={{ textDecoration: 'none', display: 'block' }}>
            <div className="news-item" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s', cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)' }}>
                  {getIcon(item.type)} {item.source}
                </span>
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{item.time}</span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                {item.title}
                {item.symbol && (
                  <span style={{ marginRight: 8, fontSize: 10, background: 'rgba(59,130,246,0.1)', color: 'var(--accent-blue)', padding: '1px 6px', borderRadius: 4 }}>
                    {item.symbol}
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
      <style jsx>{`
        .news-item:hover {
          background: rgba(255, 255, 255, 0.03);
        }
      `}</style>
    </div>
  );
}
