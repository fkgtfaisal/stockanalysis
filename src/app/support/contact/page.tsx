'use client';

import React from 'react';
import { Mail, Phone, MapPin, MessageSquare, Send, Globe } from 'lucide-react';
import Link from 'next/link';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pt-32 pb-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-4 bg-[rgba(124,58,237,0.1)] rounded-2xl mb-6">
            <MessageSquare size={48} className="text-[#7c3aed]" />
          </div>
          <h1 className="text-4xl font-extrabold mb-4 font-arabic">اتصل بنا</h1>
          <p className="text-[var(--text-secondary)] text-lg max-w-2xl mx-auto">
            نحن هنا للإجابة على استفساراتكم ومساعدتكم في تطوير تجربتكم الاستثمارية. تواصل معنا عبر أي من القنوات التالية.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Details */}
          <div className="space-y-6">
            <div className="card glass-card p-8 border border-[rgba(255,255,255,0.05)]">
              <h3 className="text-xl font-bold mb-6 font-arabic">معلومات التواصل</h3>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-[var(--bg-tertiary)] rounded-lg text-[var(--accent-blue)]">
                    <Mail size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-[var(--text-secondary)] mb-1">البريد الإلكتروني</p>
                    <p className="font-bold">support@tadawulterminal.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-[var(--bg-tertiary)] rounded-lg text-[var(--green-primary)]">
                    <Phone size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-[var(--text-secondary)] mb-1">الهاتف</p>
                    <p className="font-bold">+966 11 000 0000</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-[var(--bg-tertiary)] rounded-lg text-[#ffa000]">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-[var(--text-secondary)] mb-1">الموقع</p>
                    <p className="font-bold">الرياض، المملكة العربية السعودية</p>
                    <p className="text-sm text-[var(--text-secondary)]">مركز الملك عبد الله المالي (KAFD)</p>
                  </div>
                </div>
              </div>

              <div className="mt-10 pt-10 border-top border-[rgba(255,255,255,0.05)]">
                <h4 className="text-sm font-bold text-[var(--text-secondary)] mb-4 font-arabic">تابعنا على</h4>
                <div className="flex gap-4">
                  <button className="social-btn"><Send size={18} /></button>
                  <button className="social-btn"><Globe size={18} /></button>
                  <button className="social-btn"><MessageSquare size={18} /></button>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="card glass-card p-10 border border-[rgba(255,255,255,0.05)]">
              <h3 className="text-2xl font-bold mb-8 font-arabic">أرسل لنا رسالة</h3>
              
              <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text-secondary)] mr-2">الاسم الكامل</label>
                    <input type="text" className="w-full bg-[rgba(255,255,255,0.03)] border border-[var(--border-color)] rounded-xl py-3 px-4 focus:border-[var(--accent-blue)] outline-none transition-all" placeholder="أدخل اسمك" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text-secondary)] mr-2">البريد الإلكتروني</label>
                    <input type="email" className="w-full bg-[rgba(255,255,255,0.03)] border border-[var(--border-color)] rounded-xl py-3 px-4 focus:border-[var(--accent-blue)] outline-none transition-all" placeholder="example@mail.com" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-[var(--text-secondary)] mr-2">الموضوع</label>
                  <select className="w-full bg-[rgba(255,255,255,0.03)] border border-[var(--border-color)] rounded-xl py-3 px-4 focus:border-[var(--accent-blue)] outline-none transition-all appearance-none">
                    <option>دعم فني</option>
                    <option>استفسار عن اشتراك</option>
                    <option>اقتراح تحسين</option>
                    <option>أخرى</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-[var(--text-secondary)] mr-2">الرسالة</label>
                  <textarea rows={5} className="w-full bg-[rgba(255,255,255,0.03)] border border-[var(--border-color)] rounded-xl py-3 px-4 focus:border-[var(--accent-blue)] outline-none transition-all" placeholder="اكتب رسالتك هنا..."></textarea>
                </div>

                <button type="submit" className="btn-primary w-full py-4 flex items-center justify-center gap-2 font-bold text-lg">
                  <Send size={20} />
                  إرسال الرسالة
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center">
          <Link href="/" className="text-[var(--accent-blue)] hover:underline font-bold">العودة للرئيسية</Link>
        </div>
      </div>
    </div>
  );
}
