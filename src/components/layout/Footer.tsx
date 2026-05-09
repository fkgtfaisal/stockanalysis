'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  Activity, 
  Clock, 
  Globe, 
  MessageSquare, 
  Compass 
} from 'lucide-react';
import Link from 'next/link';
import GlobalTicker from '../GlobalTicker';

export default function Footer() {
  const [marketStatus, setMarketStatus] = useState<'OPEN' | 'CLOSED' | 'CLOSING'>('CLOSED');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      const hour = now.getHours();
      const day = now.getDay(); // 0 is Sunday, 5 is Friday, 6 is Saturday
      
      // Tadawul: 10:00 AM to 3:00 PM, Sunday to Thursday
      const isWeekend = day === 5 || day === 6;
      if (isWeekend) {
        setMarketStatus('CLOSED');
      } else if (hour >= 10 && hour < 15) {
        setMarketStatus('OPEN');
      } else if (hour === 15) {
        setMarketStatus('CLOSING');
      } else {
        setMarketStatus('CLOSED');
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="app-footer">
      {/* Upper Status Bar */}
      <div className="footer-status-bar">
        <div className="market-status-group">
          <div className={`status-dot ${marketStatus.toLowerCase()}`}></div>
          <span className="status-label">حالة السوق (تداول):</span>
          <span className={`status-value ${marketStatus.toLowerCase()}`}>
            {marketStatus === 'OPEN' ? 'مفتوح' : marketStatus === 'CLOSING' ? 'في مرحلة الإغلاق' : 'مغلق'}
          </span>
        </div>
        
        <div className="system-health">
          <div className="health-item">
            <Activity size={14} />
            <span>اتصال مباشر</span>
          </div>
          <div className="health-item">
            <Cpu size={14} />
            <span>الذكاء الاصطناعي: جاهز</span>
          </div>
          <div className="health-item">
            <ShieldCheck size={14} />
            <span>نظام آمن</span>
          </div>
        </div>

        <div className="footer-clock">
          <Clock size={14} />
          <span>{mounted ? currentTime.toLocaleTimeString('en-US', { hour12: false }) : '--:--:--'} Riyadh</span>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="footer-main">
        <div className="footer-section branding">
          <h3 className="footer-logo-text">TADAWUL<span>TERMINAL</span></h3>
          <p className="footer-tagline">منصة التحليل الفني والمالي المتقدمة للأسهم السعودية.</p>
          <div className="social-links">
            <button className="social-btn"><Compass size={18} /></button>
            <button className="social-btn"><MessageSquare size={18} /></button>
            <button className="social-btn"><Globe size={18} /></button>
          </div>
        </div>

        <div className="footer-links-grid">
          <div className="links-column">
            <h4>الأسواق</h4>
            <Link href="/">الأسهم السعودية</Link>
            <Link href="/screener">الماسح الفني</Link>
            <Link href="/screener">الأقوى صعوداً</Link>
          </div>
          <div className="links-column">
            <h4>الأدوات</h4>
            <Link href="/stock/2222">منصة الرسوم البيانية</Link>
            <Link href="/signals">إشارات التداول</Link>
            <Link href="/portfolio">محفظتي الاستثمارية</Link>
          </div>
          <div className="links-column">
            <h4>الدعم والقانونية</h4>
            <Link href="/support/about">من نحن</Link>
            <Link href="/support/contact">اتصل بنا</Link>
            <Link href="/support/help">مركز المساعدة</Link>
            <Link href="/support/terms">شروط الاستخدام</Link>
            <Link href="/support/privacy">سياسة الخصوصية</Link>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Tadawul Terminal. جميع الحقوق محفوظة.</p>
        <p className="developed-by">تم التطوير بواسطة <span className="ai-brand">Antigravity AI</span></p>
      </div>

      {/* Embedded Ticker for continuity */}
      <div className="footer-ticker-container">
        <GlobalTicker />
      </div>
    </footer>
  );
}
