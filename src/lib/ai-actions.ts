'use server';

import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// قائمة الموديلات للمحاولة بالترتيب
const MODELS_TO_TRY = ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-flash'];

function buildPrompt(params: {
  symbol: string; name: string; sector: string; currentPrice: number;
  change: number; changePercent: number; techSummary: any; periodStats: any;
}) {
  const { symbol, name, sector, currentPrice, change, changePercent, techSummary, periodStats } = params;
  return `
أنت محلل مالي فني خبير تعمل في "Saudi Stock Terminal". 
مهمتك هي كتابة تقرير تحليل فني "ذكي" ومختصر لسهم سعودي بناءً على البيانات التالية:

السهم: ${name} (${symbol})
القطاع: ${sector}
السعر الحالي: ${currentPrice.toFixed(2)} ر.س
التغير اليومي: ${change.toFixed(2)} (${changePercent.toFixed(2)}%)

المؤشرات الفنية الحالية (يومية):
- RSI (14): ${techSummary.indicators.rsi14?.toFixed(2) || 'غير متوفر'}
- MACD Line: ${techSummary.indicators.macdLine?.toFixed(4) || 'غير متوفر'}
- تقييم المتوسطات: ${techSummary.maRating}
- تقييم المذبذبات: ${techSummary.oscillatorRating}
- الإشارة العامة: ${techSummary.overallRating}

إحصائيات الفترة:
- أعلى سعر في الفترة: ${periodStats.periodHigh?.toFixed(2)}
- أدنى سعر في الفترة: ${periodStats.periodLow?.toFixed(2)}

المطلوب:
اكتب تقريراً باللغة العربية بأسلوب "تيرمينال" احترافي (Terminal Style). 
يجب أن يكون التقرير منظماً باستخدام Markdown ويتضمن العناوين التالية:

1. **الملخص التنفيذي**: (جملة واحدة تعبر عن حالة السهم الحالية).
2. **التحليل الفني المعمق**: (اشرح ماذا تعني هذه المؤشرات بأسلوب مالي راقٍ).
3. **الدعم والمقاومة**: (حدد مستويات الدعم والمقاومة بناءً على البيانات).
4. **التوقعات والنصيحة**: (نصيحة فنية مبنية على البيانات، بدون تقديم استشارة مالية قانونية، أضف تنبيه إخلاء مسؤولية).

استخدم نبرة واثقة، علمية، واحترافية جداً. لا تبالغ في التوقعات. ركز على البيانات الرقمية.
`;
}

function buildMockReport(params: {
  name: string; changePercent: number; currentPrice: number; techSummary: any; periodStats: any;
}) {
  const { name, changePercent, currentPrice, techSummary, periodStats } = params;
  const rsi = techSummary.indicators.rsi14;
  const rsiZone = rsi > 70 ? 'تشبع شرائي' : rsi < 30 ? 'تشبع بيعي' : 'حياد إيجابي';
  const trend = changePercent >= 0 ? 'إيجابي صاعد' : 'تصحيحي هادئ';
  const support = (currentPrice * 0.97).toFixed(2);
  const resistance = (currentPrice * 1.05).toFixed(2);
  const recommendation = techSummary.overallRating === 'STRONG_BUY' ? 'فرصة ممتازة' : 'للمراقبة اللصيقة';

  return `## 📊 تقرير التحليل الذكي — ${name}

### 1. الملخص التنفيذي
يبدو سهم **${name}** في مسار **${trend}** حالياً مع استقرار فوق مستويات الدعم الأساسية.

### 2. التحليل الفني المعمق
| المؤشر | القيمة | التفسير |
|--------|--------|---------|
| RSI (14) | ${rsi?.toFixed(2) || '—'} | ${rsiZone} |
| تقييم المتوسطات | ${techSummary.maRating} | ${techSummary.maBuyCount} شراء / ${techSummary.maSellCount} بيع |
| تقييم المذبذبات | ${techSummary.oscillatorRating} | ${techSummary.oscBuyCount} شراء / ${techSummary.oscSellCount} بيع |
| MACD | ${techSummary.indicators.macdLine?.toFixed(4) || '—'} | ${(techSummary.indicators.macdHistogram || 0) > 0 ? 'زخم إيجابي' : 'زخم سلبي'} |
| الإشارة العامة | **${techSummary.overallRating}** | ${techSummary.buyCount} شراء / ${techSummary.sellCount} بيع / ${techSummary.neutralCount} محايد |

- **السيولة**: تداول نشط بمتوسط حجم ${periodStats.avgVolume?.toLocaleString() || '—'} وحدة.
- أعلى سعر في الفترة: **${periodStats.periodHigh?.toFixed(2)} ر.س** | أدنى سعر: **${periodStats.periodLow?.toFixed(2)} ر.س**

### 3. الدعم والمقاومة
| المستوى | السعر |
|---------|-------|
| 🟢 دعم أول | ${support} ر.س |
| 🔴 مقاومة أولى | ${resistance} ر.س |

### 4. التوقعات والنصيحة
يُنصح بمراقبة اختراق مستوى المقاومة عند **${resistance} ر.س** لتأكيد استمرار الصعود. فنيًا، السهم **${recommendation}**.

---
> ⚠️ *إخلاء مسؤولية: هذا تحليل آلي مبني على المؤشرات الفنية لأغراض تعليمية فقط ولا يُعد توصية مالية.*

> ℹ️ *تم إنشاء هذا التقرير محلياً بسبب استنفاد حصة Gemini API المجانية. أعد المحاولة لاحقاً للحصول على تحليل AI كامل.*`;
}

export async function generateAIReport(params: {
  symbol: string;
  name: string;
  sector: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  techSummary: any;
  periodStats: any;
}) {
  const { symbol, name, sector, currentPrice, change, changePercent, techSummary, periodStats } = params;

  // إذا لم يكن هناك مفتاح API أصلاً
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('GEMINI_API_KEY missing - using local report');
    await new Promise(resolve => setTimeout(resolve, 1500));
    return { report: buildMockReport({ name, changePercent, currentPrice, techSummary, periodStats }) };
  }

  const prompt = buildPrompt(params);

  // محاولة عدة موديلات بالترتيب
  for (const modelName of MODELS_TO_TRY) {
    try {
      console.log(`[AI] Trying model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      if (text && text.trim().length > 0) {
        console.log(`[AI] Success with model: ${modelName}`);
        return { report: text };
      }
    } catch (error: any) {
      const msg = error?.message || '';
      console.warn(`[AI] Model ${modelName} failed: ${msg.slice(0, 150)}`);
      
      // إذا كان الخطأ مفتاح غير صالح، لا فائدة من محاولة موديلات أخرى
      if (msg.includes('API_KEY_INVALID') || msg.includes('API key not valid')) {
        return { 
          report: `## ⚠️ مفتاح API غير صالح\n\nتأكد من صحة \`GEMINI_API_KEY\` في ملف \`.env.local\` وأعد تشغيل السيرفر.\n\n[احصل على مفتاح جديد من هنا](https://aistudio.google.com/apikey)` 
        };
      }
      // إذا كان quota exceeded، نجرب الموديل التالي
      continue;
    }
  }

  // إذا فشلت جميع الموديلات → تقرير محلي احترافي
  console.log('[AI] All models exhausted quota — using local report');
  await new Promise(resolve => setTimeout(resolve, 1000));
  return { report: buildMockReport({ name, changePercent, currentPrice, techSummary, periodStats }) };
}
