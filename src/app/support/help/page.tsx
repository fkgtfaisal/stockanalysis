'use client';

import React from 'react';
import { HelpCircle, Mail, MessageSquare, Search, BookOpen, Zap, Shield, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export default function HelpPage() {
  const categories = [
    {
      title: 'أساسيات المنصة',
      icon: BookOpen,
      links: ['كيفية البدء', 'شرح واجهة المستخدم', 'إعدادات الحساب']
    },
    {
      title: 'الرسوم البيانية',
      icon: BarChart3,
      links: ['إضافة المؤشرات', 'أدوات الرسم', 'حفظ القوالب']
    },
    {
      title: 'التنبيهات والذكاء الاصطناعي',
      icon: Zap,
      links: ['ضبط التنبيهات السعرية', 'فهم تقارير الذكاء الاصطناعي', 'إشارات السوق']
    },
    {
      title: 'الأمان والخصوصية',
      icon: Shield,
      links: ['تأمين الحساب', 'سياسة البيانات', 'إدارة المحفظة']
    }
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pt-32 pb-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-4 bg-[rgba(41,98,255,0.1)] rounded-2xl mb-6">
            <HelpCircle size={48} className="text-[var(--accent-blue)]" />
          </div>
          <h1 className="text-4xl font-extrabold mb-4 font-arabic">مركز المساعدة والدعم</h1>
          <p className="text-[var(--text-secondary)] text-lg max-w-2xl mx-auto">
            نحن هنا لمساعدتكم في الحصول على أقصى استفادة من Tadawul Terminal. ابحث عن إجابات لأسئلتك أو تواصل معنا مباشرة.
          </p>
          
          <div className="mt-10 max-w-2xl mx-auto relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={20} />
            <input 
              type="text" 
              placeholder="كيف يمكننا مساعدتك اليوم؟" 
              className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl py-4 pr-12 pl-4 text-[var(--text-primary)] focus:border-[var(--accent-blue)] outline-none transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {categories.map((cat, idx) => (
            <div key={idx} className="card glass-card p-6 border border-[rgba(255,255,255,0.05)] hover:border-[rgba(41,98,255,0.3)] transition-all">
              <div className="w-12 h-12 bg-[var(--bg-tertiary)] rounded-lg flex items-center justify-center mb-4 text-[var(--accent-blue)]">
                <cat.icon size={24} />
              </div>
              <h3 className="text-xl font-bold mb-4 font-arabic">{cat.title}</h3>
              <ul className="space-y-2">
                {cat.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    <button className="text-[var(--text-secondary)] hover:text-[var(--accent-blue)] text-sm transition-colors">
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="card glass-card p-8 flex items-start gap-6">
            <div className="p-4 bg-[rgba(41,98,255,0.1)] rounded-xl text-[var(--accent-blue)]">
              <MessageSquare size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-2 font-arabic">الدردشة المباشرة</h3>
              <p className="text-[var(--text-secondary)] mb-4">تحدث مع خبراء الدعم الفني لدينا في الوقت الفعلي.</p>
              <button className="btn-primary px-6 py-2 text-sm font-bold">بدء المحادثة</button>
            </div>
          </div>
          
          <div className="card glass-card p-8 flex items-start gap-6">
            <div className="p-4 bg-[rgba(124,58,237,0.1)] rounded-xl text-[#7c3aed]">
              <Mail size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-2 font-arabic">الدعم عبر البريد</h3>
              <p className="text-[var(--text-secondary)] mb-4">أرسل استفسارك وسيقوم فريقنا بالرد خلال 24 ساعة.</p>
              <button className="px-6 py-2 bg-[var(--bg-tertiary)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded-lg text-sm font-bold transition-all border border-[var(--border-color)]">إرسال بريد</button>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link href="/" className="text-[var(--accent-blue)] hover:underline font-bold">العودة للرئيسية</Link>
        </div>
      </div>
    </div>
  );
}
