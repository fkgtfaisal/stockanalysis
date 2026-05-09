'use client';

import React from 'react';
import { ShieldCheck, Lock, Eye, Database, Info } from 'lucide-react';
import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-4 bg-[rgba(8,153,129,0.1)] rounded-2xl mb-6">
            <ShieldCheck size={48} className="text-[var(--green-primary)]" />
          </div>
          <h1 className="text-4xl font-extrabold mb-4 font-arabic">سياسة الخصوصية</h1>
          <p className="text-[var(--text-secondary)] text-lg">نحن نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية.</p>
        </div>
        
        <div className="space-y-8">
          <section className="card glass-card p-8 border border-[rgba(255,255,255,0.05)] hover:border-[rgba(8,153,129,0.2)] transition-all">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-5 flex items-center gap-3 font-arabic">
              <Database className="text-[var(--green-primary)]" />
              1. جمع المعلومات
            </h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              نقوم بجمع الحد الأدنى من المعلومات اللازمة لتشغيل المنصة وتحسين تجربتك. يشمل ذلك المعلومات التي تقدمها عند استخدام أدوات التحليل أو الاشتراك في التنبيهات، بالإضافة إلى بيانات الاستخدام التقنية التي تساعدنا في اكتشاف الأخطاء.
            </p>
          </section>

          <section className="card glass-card p-8 border border-[rgba(255,255,255,0.05)] hover:border-[rgba(8,153,129,0.2)] transition-all">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-5 flex items-center gap-3 font-arabic">
              <Lock className="text-[var(--green-primary)]" />
              2. حماية البيانات
            </h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              نستخدم تقنيات تشفير متطورة (SSL) لحماية جميع البيانات المرسلة والمستلمة عبر منصتنا. بياناتك مخزنة في خوادم آمنة ولا يتم الوصول إليها إلا من قبل الموظفين المخولين بذلك لغرض تقديم الخدمة.
            </p>
          </section>

          <section className="card glass-card p-8 border border-[rgba(255,255,255,0.05)] hover:border-[rgba(8,153,129,0.2)] transition-all">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-5 flex items-center gap-3 font-arabic">
              <Eye className="text-[var(--green-primary)]" />
              3. ملفات تعريف الارتباط (Cookies)
            </h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              نستخدم ملفات تعريف الارتباط لتحسين أداء الموقع، تذكر إعداداتك المفضلة (مثل الوضع الداكن)، وتوفير تجربة مخصصة لك. يمكنك التحكم في إعدادات ملفات تعريف الارتباط عبر متصفحك.
            </p>
          </section>

          <section className="card glass-card p-8 border border-[rgba(255,255,255,0.05)] hover:border-[rgba(8,153,129,0.2)] transition-all">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-5 flex items-center gap-3 font-arabic">
              <Info className="text-[var(--green-primary)]" />
              4. التزاماتنا تجاهك
            </h2>
            <ul className="list-disc list-inside space-y-3 text-[var(--text-secondary)]">
              <li>لن نقوم ببيع أو تأجير بياناتك لأي طرف ثالث.</li>
              <li>نلتزم بالشفافية الكاملة حول كيفية استخدام بياناتك.</li>
              <li>لك الحق في طلب حذف بياناتك المسجلة لدينا في أي وقت.</li>
            </ul>
          </section>
        </div>

        <div className="mt-16 text-center">
          <Link href="/" className="btn-primary px-10 py-4 inline-block font-bold" style={{ background: 'var(--green-primary)' }}>العودة للرئيسية</Link>
        </div>
      </div>
    </div>
  );
}
