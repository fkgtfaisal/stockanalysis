'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { NEWS_DATA } from '@/lib/data/news';
import { ChevronRight, Calendar, User, Share2, ArrowRight, Building2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewsDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const newsItem = NEWS_DATA.find(item => item.id === id);

  if (!newsItem) {
    return (
      <div className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--text-secondary)' }}>عذراً، لم يتم العثور على هذا الخبر</h2>
        <Link href="/" style={{ color: 'var(--accent-blue)', marginTop: '20px', display: 'inline-block' }}>العودة للرئيسية</Link>
      </div>
    );
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('تم نسخ الرابط للمشاركة');
  };

  return (
    <div className="news-detail-page fade-in">
      <div className="news-container">
        {/* Breadcrumbs */}
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <ChevronRight size={14} />
          <span>أخبار السوق</span>
          <ChevronRight size={14} />
          <span className="current">{newsItem.title}</span>
        </nav>

        <header className="article-header">
          <div className="category-badge" data-type={newsItem.type}>
            {newsItem.type === 'corporate' ? 'أخبار الشركات' : newsItem.type === 'alert' ? 'تنبيه هام' : 'أخبار عامة'}
          </div>
          <h1 className="article-title">{newsItem.title}</h1>
          
          <div className="article-meta">
            <div className="meta-item">
              <User size={16} />
              <span>المصدر: {newsItem.source}</span>
            </div>
            <div className="meta-item">
              <Calendar size={16} />
              <span>{newsItem.time}</span>
            </div>
            <button className="share-btn" onClick={handleShare}>
              <Share2 size={16} /> مشاركة
            </button>
          </div>
        </header>

        <main className="article-content">
          {newsItem.image && (
            <div className="article-image-container">
               <img src={newsItem.image} alt={newsItem.title} className="article-image" />
            </div>
          )}
          
          <div className="content-text">
            {newsItem.content.split('\n').map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {newsItem.symbol && (
              <div className="related-stock-card">
                  <div className="related-header">
                      <Building2 size={20} color="var(--accent-blue)" />
                      <span>الشركة المرتبطة بالخبر</span>
                  </div>
                  <div className="related-body">
                      <div className="stock-info">
                          <span className="stock-symbol">{newsItem.symbol}</span>
                          <span className="stock-hint">بيانات السوق المباشرة متوفرة</span>
                      </div>
                      <Link href={`/stock/${newsItem.symbol}`} className="view-stock-btn">
                          عرض صفحة السهم <ArrowRight size={16} />
                      </Link>
                  </div>
              </div>
          )}
        </main>

        <footer className="article-footer">
          <button className="back-btn" onClick={() => router.back()}>
             <ArrowRight size={18} /> العودة للسابق
          </button>
        </footer>
      </div>

      <style jsx>{`
        .news-detail-page {
          min-height: 100vh;
          padding: 40px 20px;
          background: var(--bg-primary);
        }
        .news-container {
          max-width: 800px;
          margin: 0 auto;
        }
        .breadcrumbs {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: var(--text-secondary);
          margin-bottom: 30px;
        }
        .breadcrumbs a {
          color: var(--text-secondary);
          text-decoration: none;
          transition: color 0.2s;
        }
        .breadcrumbs a:hover {
          color: var(--accent-blue);
        }
        .breadcrumbs .current {
          color: var(--text-muted);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .article-header {
          margin-bottom: 40px;
        }
        .category-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 16px;
        }
        .category-badge[data-type='corporate'] { background: rgba(59,130,246,0.1); color: var(--accent-blue); }
        .category-badge[data-type='alert'] { background: rgba(242,54,69,0.1); color: var(--red-primary); }
        .category-badge[data-type='general'] { background: var(--bg-tertiary); color: var(--text-secondary); }

        .article-title {
          font-size: 32px;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.3;
          margin-bottom: 24px;
        }

        .article-meta {
          display: flex;
          align-items: center;
          gap: 24px;
          flex-wrap: wrap;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--border-color);
        }
        .meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: var(--text-secondary);
        }
        .share-btn {
          background: none;
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 13px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
          margin-right: auto;
        }
        .share-btn:hover {
          background: var(--bg-tertiary);
          color: #fff;
          border-color: var(--text-muted);
        }

        .article-content {
          margin-bottom: 60px;
        }
        .article-image-container {
          width: 100%;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 30px;
          border: 1px solid var(--border-color);
        }
        .article-image {
          width: 100%;
          height: auto;
          display: block;
        }
        .content-text {
          font-size: 18px;
          line-height: 1.8;
          color: var(--text-primary);
          opacity: 0.9;
        }
        .content-text p {
          margin-bottom: 24px;
        }

        .related-stock-card {
          margin-top: 50px;
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 24px;
        }
        .related-header {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          font-weight: 700;
          margin-bottom: 16px;
          color: var(--text-primary);
        }
        .related-body {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .stock-symbol {
          font-size: 24px;
          font-weight: 800;
          color: var(--accent-blue);
          display: block;
        }
        .stock-hint {
          font-size: 12px;
          color: var(--text-muted);
        }
        .view-stock-btn {
          background: var(--accent-blue);
          color: white;
          text-decoration: none;
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: transform 0.2s;
        }
        .view-stock-btn:hover {
          transform: translateX(-4px);
          background: var(--accent-blue-hover);
        }

        .article-footer {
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
          transition: color 0.2s;
        }
        .back-btn:hover {
          color: #fff;
        }

        @media (max-width: 600px) {
          .article-title { font-size: 24px; }
          .article-meta { gap: 12px; }
          .share-btn { margin-right: 0; width: 100%; justify-content: center; margin-top: 12px; }
          .related-body { flex-direction: column; align-items: flex-start; gap: 20px; }
          .view-stock-btn { width: 100%; justify-content: center; }
        }
      `}</style>
    </div>
  );
}
