import React from 'react';
import Link from 'next/link';
import { fetchScreenerData } from '@/lib/actions';
import ScreenerTable from '@/components/ScreenerTable';
import { Filter, Zap, Shield, TrendingUp } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ScreenerPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { filter } = await searchParams;
  const allData = await fetchScreenerData();

  const activeFilter = filter || 'all';

  return (
    <div className="screener-page fade-in">
      <header className="page-header">
        <div className="header-content">
          <div className="header-icon-wrapper">
            <Filter size={24} color="var(--accent-blue)" />
          </div>
          <div>
            <h1 className="page-title">ماسيح السوق الذكي</h1>
            <p className="page-subtitle">فلترة وتحليل كافة شركات السوق السعودي بناءً على المؤشرات الفنية والزخم</p>
          </div>
        </div>
      </header>

      <div className="quick-filters-bar">
        <div className="filter-label">استراتيجيات جاهزة:</div>
        <div className="filter-chips">
          <Link href="/screener" className={`filter-chip ${activeFilter === 'all' ? 'active' : ''}`}>
            <Zap size={14} />
            الكل
          </Link>
          <Link href="/screener?filter=rsi_oversold" className={`filter-chip ${activeFilter === 'rsi_oversold' ? 'active' : ''}`}>
            <TrendingUp size={14} />
            تشبع بيع (RSI)
          </Link>
          <Link href="/screener?filter=strong_buy" className={`filter-chip ${activeFilter === 'strong_buy' ? 'active' : ''}`}>
            <Shield size={14} />
            شراء قوي
          </Link>
          <Link href="/screener?filter=sharia_compliant" className={`filter-chip ${activeFilter === 'sharia_compliant' ? 'active' : ''}`}>
            <Shield size={14} />
            الشركات النقية
          </Link>
        </div>
      </div>

      <div className="screener-main">
        <ScreenerTable items={allData} activeFilter={activeFilter} />
      </div>

    </div>
  );
}
