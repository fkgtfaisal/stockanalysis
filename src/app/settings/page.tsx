'use client';

import React, { useState } from 'react';
import { Settings, Moon, Sun, Monitor, Bell, Shield, User, Globe, Layout, Save } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const [theme, setTheme] = useState('dark');
  const [notifications, setNotifications] = useState({
    priceAlerts: true,
    news: false,
    aiReports: true
  });

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pt-32 pb-20 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-12">
          <div className="p-3 bg-[var(--bg-tertiary)] rounded-2xl text-[var(--accent-blue)]">
            <Settings size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-arabic">الإعدادات</h1>
            <p className="text-[var(--text-secondary)]">تخصيص تجربتك في Tadawul Terminal</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-1 space-y-2">
            <button className="w-full flex items-center gap-3 px-4 py-3 bg-[rgba(41,98,255,0.1)] text-[var(--accent-blue)] rounded-xl font-bold transition-all">
              <Layout size={18} />
              <span className="font-arabic">المظهر العام</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] rounded-xl transition-all">
              <Bell size={18} />
              <span className="font-arabic">التنبيهات</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] rounded-xl transition-all">
              <Shield size={18} />
              <span className="font-arabic">الخصوصية والأمان</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] rounded-xl transition-all">
              <User size={18} />
              <span className="font-arabic">الحساب</span>
            </button>
          </div>

          {/* Main Settings Panel */}
          <div className="lg:col-span-3 space-y-8">
            {/* Appearance */}
            <section className="card glass-card p-8 border border-[rgba(255,255,255,0.05)]">
              <h3 className="text-xl font-bold mb-6 font-arabic border-b border-[var(--border-color)] pb-4">المظهر</h3>
              
              <div className="space-y-6">
                <div>
                  <p className="font-bold mb-4 text-sm text-[var(--text-secondary)]">السمة (Theme)</p>
                  <div className="grid grid-cols-3 gap-4">
                    <button 
                      onClick={() => setTheme('light')}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${theme === 'light' ? 'border-[var(--accent-blue)] bg-[rgba(41,98,255,0.05)]' : 'border-transparent bg-[var(--bg-tertiary)]'}`}
                    >
                      <Sun size={24} className={theme === 'light' ? 'text-[var(--accent-blue)]' : ''} />
                      <span className="text-sm font-bold">فاتح</span>
                    </button>
                    <button 
                      onClick={() => setTheme('dark')}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${theme === 'dark' ? 'border-[var(--accent-blue)] bg-[rgba(41,98,255,0.05)]' : 'border-transparent bg-[var(--bg-tertiary)]'}`}
                    >
                      <Moon size={24} className={theme === 'dark' ? 'text-[var(--accent-blue)]' : ''} />
                      <span className="text-sm font-bold">داكن</span>
                    </button>
                    <button 
                      onClick={() => setTheme('system')}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${theme === 'system' ? 'border-[var(--accent-blue)] bg-[rgba(41,98,255,0.05)]' : 'border-transparent bg-[var(--bg-tertiary)]'}`}
                    >
                      <Monitor size={24} className={theme === 'system' ? 'text-[var(--accent-blue)]' : ''} />
                      <span className="text-sm font-bold">تلقائي</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between py-4 border-t border-[var(--border-color)]">
                  <div>
                    <p className="font-bold font-arabic font-arabic">اللغة</p>
                    <p className="text-xs text-[var(--text-secondary)]">اللغة المستخدمة في واجهة النظام</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-[var(--bg-tertiary)] rounded-lg">
                    <Globe size={14} />
                    <span className="text-sm font-bold">العربية</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Notifications */}
            <section className="card glass-card p-8 border border-[rgba(255,255,255,0.05)]">
              <h3 className="text-xl font-bold mb-6 font-arabic border-b border-[var(--border-color)] pb-4">التنبيهات</h3>
              
              <div className="space-y-4">
                {[
                  { id: 'priceAlerts', label: 'تنبيهات الأسعار', desc: 'إشعارات لحظية عند وصول الأسهم لمستويات محددة' },
                  { id: 'news', label: 'أخبار عاجلة', desc: 'أخبار الشركات والتقارير المالية المهمة' },
                  { id: 'aiReports', label: 'تقارير الذكاء الاصطناعي', desc: 'إشعار عند صدور التحليل اليومي الشامل' }
                ].map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-bold font-arabic">{item.label}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={notifications[item.id as keyof typeof notifications]}
                        onChange={() => setNotifications({...notifications, [item.id]: !notifications[item.id as keyof typeof notifications]})}
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--accent-blue)]"></div>
                    </label>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex justify-end gap-4 mt-8">
              <button className="px-8 py-3 bg-[var(--bg-tertiary)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded-xl font-bold transition-all">
                إعادة ضبط
              </button>
              <button className="px-10 py-3 bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)] text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-[rgba(41,98,255,0.3)] transition-all">
                <Save size={18} />
                حفظ التغييرات
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
