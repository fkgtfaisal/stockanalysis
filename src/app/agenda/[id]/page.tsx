'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AGENDA_DATA } from '@/lib/data/events';
import { ChevronRight, Calendar, MapPin, AlertTriangle, ArrowRight, Building2, Clock, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AgendaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const event = AGENDA_DATA.find(item => item.id === id);

  if (!event) {
    return (
      <div className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--text-secondary)' }}>عذراً، لم يتم العثور على هذا الحدث</h2>
        <Link href="/" style={{ color: 'var(--accent-blue)', marginTop: '20px', display: 'inline-block' }}>العودة للرئيسية</Link>
      </div>
    );
  }

  const getImpactColor = (impact?: string) => {
    switch (impact) {
      case 'high': return 'var(--red-primary)';
      case 'medium': return 'var(--apple-orange)';
      case 'low': return 'var(--green-primary)';
      default: return 'var(--text-muted)';
    }
  };

  const getImpactLabel = (impact?: string) => {
    switch (impact) {
      case 'high': return 'تأثير مرتفع';
      case 'medium': return 'تأثير متوسط';
      case 'low': return 'تأثير منخفض';
      default: return 'تأثير غير محدد';
    }
  };

  return (
    <div className="agenda-detail-page fade-in">
      <div className="agenda-container">
        {/* Breadcrumbs */}
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <ChevronRight size={14} />
          <span>أجندة السوق</span>
          <ChevronRight size={14} />
          <span className="current">{event.title}</span>
        </nav>

        <header className="event-header">
          <div className="type-badge" data-type={event.type}>
            {event.type === 'earnings' ? '📊 نتائج مالية' : event.type === 'dividend' ? '💰 توزيعات' : event.type === 'assembly' ? '🤝 جمعية عمومية' : '🚀 اكتتاب'}
          </div>
          <h1 className="event-title">{event.title}</h1>
          
          <div className="event-quick-info">
            <div className="info-item">
              <Calendar size={18} />
              <div className="info-text">
                <span className="label">التاريخ</span>
                <span className="value">{event.date}</span>
              </div>
            </div>
            {event.impact && (
              <div className="info-item">
                <AlertTriangle size={18} style={{ color: getImpactColor(event.impact) }} />
                <div className="info-text">
                  <span className="label">الأهمية</span>
                  <span className="value" style={{ color: getImpactColor(event.impact) }}>{getImpactLabel(event.impact)}</span>
                </div>
              </div>
            )}
            {event.location && (
              <div className="info-item">
                <MapPin size={18} />
                <div className="info-text">
                  <span className="label">الموقع</span>
                  <span className="value">{event.location}</span>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="event-content">
          <div className="content-card">
            <h2 className="section-title">تفاصيل الحدث</h2>
            <div className="description-text">
              {event.description.split('\n').map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="actions-grid">
            {event.symbol && (
              <div className="action-card stock-link">
                <Building2 size={24} />
                <div className="action-info">
                  <h3>تحليل الشركة</h3>
                  <p>اطلع على البيانات المالية والمؤشرات الفنية لـ {event.symbol}</p>
                </div>
                <Link href={`/stock/${event.symbol}`} className="action-btn primary">
                  انتقل للمحلل <ArrowRight size={16} />
                </Link>
              </div>
            )}
            
            <div className="action-card calendar-add">
              <Clock size={24} />
              <div className="action-info">
                <h3>تذكير بالموعد</h3>
                <p>أضف هذا الحدث إلى تقويمك الشخصي لتلقي تنبيه</p>
              </div>
              <button 
                className="action-btn secondary"
                onClick={() => toast.success('سيتم تذكيرك قبل الحدث بـ 24 ساعة')}
              >
                تنبيهي <CheckCircle2 size={16} />
              </button>
            </div>
          </div>
        </main>

        <footer className="agenda-footer">
          <button className="back-btn" onClick={() => router.back()}>
             <ArrowRight size={18} /> العودة للسوق
          </button>
        </footer>
      </div>

      <style jsx>{`
        .agenda-detail-page {
          min-height: 100vh;
          padding: 40px 20px;
          background: var(--bg-primary);
        }
        .agenda-container {
          max-width: 900px;
          margin: 0 auto;
        }
        .breadcrumbs {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: var(--text-secondary);
          margin-bottom: 40px;
        }
        .breadcrumbs a {
          color: var(--text-secondary);
          text-decoration: none;
        }
        .breadcrumbs .current {
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .event-header {
          margin-bottom: 40px;
        }
        .type-badge {
          display: inline-block;
          padding: 6px 16px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 20px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
        }

        .event-title {
          font-size: 36px;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 30px;
          line-height: 1.2;
        }

        .event-quick-info {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          padding: 24px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 16px;
        }
        .info-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          color: var(--text-secondary);
        }
        .info-text {
          display: flex;
          flex-direction: column;
        }
        .info-text .label {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-muted);
          margin-bottom: 4px;
        }
        .info-text .value {
          font-size: 15px;
          font-weight: 700;
          color: var(--text-primary);
        }

        .event-content {
          margin-bottom: 60px;
        }
        .content-card {
          padding: 30px;
          background: var(--bg-secondary);
          border-radius: 16px;
          border: 1px solid var(--border-color);
          margin-bottom: 30px;
        }
        .section-title {
          font-size: 18px;
          font-weight: 700;
          margin-bottom: 20px;
          color: var(--accent-blue);
        }
        .description-text {
          font-size: 17px;
          line-height: 1.8;
          color: var(--text-primary);
          opacity: 0.9;
        }
        .description-text p {
          margin-bottom: 20px;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .action-card {
          padding: 24px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .action-card svg {
          color: var(--accent-blue);
        }
        .action-info h3 {
          font-size: 16px;
          margin-bottom: 8px;
        }
        .action-info p {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.4;
        }
        .action-btn {
          margin-top: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          text-decoration: none;
        }
        .action-btn.primary {
          background: var(--accent-blue);
          color: white;
          border: none;
        }
        .action-btn.primary:hover {
          transform: translateX(-4px);
          filter: brightness(1.1);
        }
        .action-btn.secondary {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
          border: 1px solid var(--border-color);
        }
        .action-btn.secondary:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .agenda-footer {
          padding-top: 30px;
          border-top: 1px solid var(--border-color);
        }
        .back-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        @media (max-width: 768px) {
          .actions-grid { grid-template-columns: 1fr; }
          .event-title { font-size: 28px; }
        }
      `}</style>
    </div>
  );
}
