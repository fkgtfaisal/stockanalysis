'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Search from '@/components/Search';
import { 
  BarChart3, 
  LayoutDashboard, 
  Zap, 
  Bell, 
  User, 
  Menu, 
  X,
  Globe,
  Settings,
  ChevronDown
} from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'الأسواق', href: '/', icon: Globe },
    { name: 'الماسح الفني', href: '/screener', icon: BarChart3 },
    { name: 'الإشارات', href: '/signals', icon: Zap },
    { name: 'المحفظة', href: '/portfolio', icon: LayoutDashboard },
  ];

  return (
    <header className={`app-header ${isScrolled ? 'scrolled' : ''}`}>
      <div className="header-container">
        {/* Logo Section */}
        <Link href="/" className="header-brand">
          <div className="header-logo">
            <BarChart3 size={20} className="logo-icon" />
          </div>
          <div className="header-title-group">
            <span className="header-title-main">تـداول</span>
            <span className="header-title-sub">تيرمينال</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="header-nav">
          {navLinks.map((link) => (
            <Link 
              key={link.href} 
              href={link.href}
              className={`nav-link ${pathname === link.href ? 'active' : ''}`}
            >
              <link.icon size={18} />
              <span>{link.name}</span>
            </Link>
          ))}
        </nav>

        {/* Search & Actions */}
        <div className="header-actions">
          <div className="header-search-wrapper">
            <Search />
          </div>
          
          <div className="header-icon-group">
            <Link href="/signals" className="icon-btn" title="تنبيهات الإشارات">
              <Bell size={20} />
              <span className="btn-badge"></span>
            </Link>
            <Link href="/settings" className="icon-btn" title="الإعدادات">
              <Settings size={20} />
            </Link>
            <div className="user-profile" title="الملف الشخصي">
              <div className="user-avatar">
                <User size={18} />
              </div>
              <ChevronDown size={14} className="chevron" />
            </div>
          </div>

          <button 
            className="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-menu-overlay fade-in">
          <div className="mobile-menu-content slide-down">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`mobile-nav-link ${pathname === link.href ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <link.icon size={22} />
                <span>{link.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
