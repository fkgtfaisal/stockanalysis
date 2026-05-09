'use client';

import React from 'react';
import { FileText, ShieldCheck, Scale, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-4 bg-[rgba(41,98,255,0.1)] rounded-2xl mb-6">
            <FileText size={48} className="text-[var(--accent-blue)]" />
          </div>
          <h1 className="text-4xl font-extrabold mb-4 font-arabic">شروط الاستخدام</h1>
          <p className="text-[var(--text-secondary)] text-lg">آخر تحديث: 19 أبريل 2026</p>
        </div>
        
        <div className="space-y-8">
          <section className="card glass-card p-8 border border-[rgba(255,255,255,0.05)] hover:border-[rgba(41,98,255,0.3)] transition-all">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-5 flex items-center gap-3 font-arabic">
              <ShieldCheck className="text-[var(--accent-blue)]" />
              1. قبول الشروط
            </h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              باستخدامك لمنصة Tadawul Terminal، فإنك توافق على الالتزام بشروط الاستخدام الموضحة هنا وجميع القوانين واللوائح المعمول بها في المملكة العربية السعودية. إذا كنت لا توافق على أي من هذه الشروط، يُمنع عليك استخدام أو الوصول إلى هذا الموقع.
            </p>
          </section>

          <section className="card glass-card p-8 border border-[rgba(255,255,255,0.05)] hover:border-[rgba(41,98,255,0.3)] transition-all">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-5 flex items-center gap-3 font-arabic">
              <AlertCircle className="text-[var(--accent-blue)]" />
              2. طبيعة الخدمة وإخلاء المسؤولية
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] leading-relaxed">
              <p>
                هذه المنصة هي أداة تحليل فني ومالي وليست جهة استشارية مالية مرخصة. جميع الإشارات التقنية، التحليلات، وتقارير الذكاء الاصطناعي المولدة هي نتيجة خوارزميات برمجية وبيانات تاريخية.
              </p>
              <div className="p-4 bg-[rgba(242,54,69,0.1)] border-r-4 border-[var(--red-primary)] rounded-l-lg">
                <p className="font-bold text-[var(--text-primary)] mb-2">تنبيه هام:</p>
                <p>لا تعتبر أي معلومة في هذه المنصة نصيحة استثمارية بالشراء أو البيع. قرار الاستثمار يقع تحت مسؤوليتك الكاملة.</p>
              </div>
            </div>
          </section>

          <section className="card glass-card p-8 border border-[rgba(255,255,255,0.05)] hover:border-[rgba(41,98,255,0.3)] transition-all">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-5 flex items-center gap-3 font-arabic">
              <Scale className="text-[var(--accent-blue)]" />
              3. حقوق الملكية والفكرية
            </h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              جميع حقوق الملكية الفكرية للمحتوى، البرمجيات، الرسوم البيانية، والعلامات التجارية في هذه المنصة تعود لـ Tadawul Terminal. يُمنع منعاً باتاً نسخ أو إعادة توزيع أي جزء من المحتوى لأغراض تجارية دون إذن كتابي مسبق.
            </p>
          </section>

          <section className="card glass-card p-8 border border-[rgba(255,255,255,0.05)] hover:border-[rgba(41,98,255,0.3)] transition-all">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-5 font-arabic">4. دقة البيانات</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              بينما نسعى لتوفير أدق البيانات الممكنة، فإننا لا نضمن خلو البيانات من الأخطاء أو التأخير الناتج عن مزودي البيانات أو المشاكل التقنية. البيانات تُقدم "كما هي" دون أي ضمانات.
            </p>
          </section>
        </div>

        <div className="mt-16 text-center">
          <Link href="/" className="btn-primary px-10 py-4 inline-block font-bold">العودة للرئيسية</Link>
        </div>
      </div>
    </div>
  );
}

