'use client';

import React from 'react';
import Link from 'next/link';
import { AGENDA_DATA } from '@/lib/data/events';

export default function EventsCalendar() {
  const getIcon = (type: string) => {
    switch (type) {
      case 'earnings': return '📊';
      case 'dividend': return '💰';
      case 'assembly': return '🤝';
      case 'ipo': return '🚀';
      default: return '📅';
    }
  };

  const getBadgeClass = (type: string) => {
    switch (type) {
      case 'earnings': return 'badge-info';
      case 'dividend': return 'badge-success';
      case 'assembly': return 'badge-warning';
      default: return 'badge-neutral';
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'earnings': return 'نتائج مالية';
      case 'dividend': return 'أرباح';
      case 'assembly': return 'جمعية';
      default: return 'حدث';
    }
  };

  return (
    <div className="card calendar-card" style={{ height: '100%' }}>
      <div className="card-header" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 className="card-title" style={{ fontSize: 13 }}>أجندة السوق القادمة</h3>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>أبريل 2026</span>
      </div>
      <div className="card-body calendar-body" style={{ padding: 0 }}>
        {AGENDA_DATA.map((event) => (
          <Link key={event.id} href={`/agenda/${event.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <div className={`calendar-item interactive`}>
              <div className="calendar-date-box">
                <span className="calendar-day">{event.date.split('-')[2]}</span>
                <span className="calendar-month">أبريل</span>
              </div>
              <div className="calendar-info">
                <div className="calendar-meta">
                  <span className={`calendar-badge ${getBadgeClass(event.type)}`}>
                    {getIcon(event.type)} {getTypeText(event.type)}
                  </span>
                  {event.symbol && <span className="calendar-symbol">{event.symbol}</span>}
                </div>
                <div className="calendar-title">{event.title}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
