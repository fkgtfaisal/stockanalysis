'use client';

import React from 'react';
import { Info, BarChart3, Zap, ShieldCheck, Cpu, Users, Target, Shield } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
  const values = [
    { title: 'الدقة والسرعة', desc: 'نحن نؤمن بأن الثانية الواحدة تصنع فرقاً في عالم التداول، لذا نوفر بيانات فائقة السرعة.', icon: Zap },
    { title: 'الذكاء الاصطناعي', desc: 'نستخدم أحدث تقنيات التعلم الآلي لتحليل الأنماط التاريخية وتقديم توقعات ذكية.', icon: Cpu },
    { title: 'الشفافية الكاملة', desc: 'نوضّح دائماً منهجينا في التحليل ونضع احتمالات الخطأ والصواب أمام المتداول.', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pt-32 pb-20 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center justify-center p-4 bg-[rgba(41,98,255,0.1)] rounded-2xl mb-6">
            <Info size={48} className="text-[var(--accent-blue)]" />
          </div>
          <h1 className="text-5xl font-extrabold mb-6 font-arabic">عن تداول تيرمينال</h1>
          <p className="text-[var(--text-secondary)] text-xl max-w-3xl mx-auto leading-relaxed">
            نحن الجيل القادم من منصات التحليل الفني للسوق السعودي. نجمع بين قوة البيانات الضخمة وبساطة التصميم لنمكّن المتداول من اتخاذ قرارات مبنية على علم لا عاطفة.
          </p>
        </div>

        {/* Vision & Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          <div className="card glass-card p-10 border border-[rgba(255,255,255,0.05)]">
            <Target className="text-[var(--accent-blue)] mb-6" size={40} />
            <h3 className="text-2xl font-bold mb-4 font-arabic">رؤيتنا</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed text-lg">
              أن نكون المنصة رقم واحد والمصدر الأكثر ثقة للمستثمرين في تداول، من خلال توفير أدوات تحليل عالمية المستوى تضاهي منصات التداول الدولية مثل Bloomberg وTradingView ولكن بروح وهوية سعودية.
            </p>
          </div>
          <div className="card glass-card p-10 border border-[rgba(255,255,255,0.05)]">
            <Shield size={40} className="text-[var(--green-primary)] mb-6" />
            <h3 className="text-2xl font-bold mb-4 font-arabic">رسالتنا</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed text-lg">
              ديمقراطية البيانات المالية؛ حيث نسعى لتوفير التحليلات المعقدة التي كانت حكراً على المؤسسات المالية الكبرى، ووضعها في يد المتداول الفرد بطريقة مبسطة، دقيقة، وقابلة للتنفيذ.
            </p>
          </div>
        </div>

        {/* Why Us Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-10 font-arabic">ما الذي يميزنا؟</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((v, i) => (
              <div key={i} className="flex flex-col items-center p-8 bg-[rgba(255,255,255,0.02)] rounded-3xl border border-[rgba(255,255,255,0.05)]">
                <div className="p-4 bg-[var(--bg-tertiary)] rounded-2xl text-[var(--accent-blue)] mb-6">
                  <v.icon size={32} />
                </div>
                <h4 className="text-xl font-bold mb-3 font-arabic">{v.title}</h4>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Team / Stats Info */}
        <div className="card glass-card p-12 mt-20 text-center border border-[rgba(41,98,255,0.2)]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-2">
              <p className="text-4xl font-black text-[var(--accent-blue)]">21</p>
              <p className="text-sm text-[var(--text-secondary)]">قطاع مغطى</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl font-black text-[var(--green-primary)]">200+</p>
              <p className="text-sm text-[var(--text-secondary)]">شركة تداول</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl font-black text-[#7c3aed]">50k+</p>
              <p className="text-sm text-[var(--text-secondary)]">تنبيه ذكي</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl font-black text-[#ffa000]">99.9%</p>
              <p className="text-sm text-[var(--text-secondary)]">دقة البيانات</p>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center">
          <Link href="/" className="btn-primary px-10 py-4 inline-block font-bold">ابدأ رحلتك الآن</Link>
        </div>
      </div>
    </div>
  );
}
