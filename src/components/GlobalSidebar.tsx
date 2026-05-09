'use client';

import React, { useState } from 'react';
import Watchlist from './Watchlist';
import AlertsSidebar from './AlertsSidebar';
import { useAlerts } from '@/context/AlertContext';
import Link from 'next/link';
import { BarChart2, Clock, Info, Bell, Newspaper, LayoutGrid, Filter, Settings, Zap } from 'lucide-react';

interface GlobalSidebarProps {
  initialStocks: any[];
}

export default function GlobalSidebar({ initialStocks }: GlobalSidebarProps) {
  const [activeTool, setActiveTool] = useState('watchlist');
  const { alerts } = useAlerts();

  return (
    <aside className="tv-sidebar">
      {/* Vertical Icon Strip */}
      <div className="tv-icon-strip">
        <div 
          className={`tv-icon-item ${activeTool === 'watchlist' ? 'active' : ''}`}
          onClick={() => setActiveTool('watchlist')}
          title="قائمة المتابعة"
        >
          <LayoutGrid size={20} />
        </div>
        <Link href="/signals" className={`tv-icon-item ${activeTool === 'alerts' ? 'active' : ''}`} title="إشارات التداول">
          <Zap size={20} />
          {alerts.length > 0 && <span style={{ position: 'absolute', top: 4, right: 4, width: 8, height: 8, background: 'var(--red-primary)', borderRadius: '50%' }}></span>}
        </Link>
        <Link href="/screener" className="tv-icon-item" title="الماسح الفني">
          <Filter size={20} />
        </Link>
        <Link href="/portfolio" className="tv-icon-item" title="المحفظة الاستثمارية">
          <Clock size={20} />
        </Link>
        <Link href="/support/help" className="tv-icon-item" title="مركز المساعدة">
          <Info size={20} />
        </Link>
        <Link href="/settings" className="tv-icon-item" style={{ marginTop: 'auto' }} title="الإعدادات">
          <Settings size={20} />
        </Link>
      </div>

      {/* Main Panel */}
      <div className="tv-sidebar-panel">
        {activeTool === 'watchlist' && <Watchlist title="قائمة متابعة فيصل" stocks={initialStocks} />}
        {activeTool === 'alerts' && <AlertsSidebar />}
      </div>
    </aside>
  );
}
