# یادگیری هوش مصنوعی لایه‌به‌لایه (نسخه فارسی)

ترجمه و بومی‌سازی کامل فارسی (راست‌به‌چپ) آموزش تعاملی و بصری **[Learn AI Layer by Layer](https://learnai.robennals.org)** اثر **Rob Ennals**، تحت مجوز آزاد [Apache 2.0](./LICENSE).

این سایت مفاهیم بنیادین هوش مصنوعی مدرن را از پایه (محاسبه، بهینه‌سازی، نورون‌ها، بردارها، جاسازی‌ها، پیش‌بینی واژه بعدی، توجه، موقعیت، ترنسفورمرها، پس‌آموزش، گفت‌وگو، استدلال، عامل‌ها، جامعه و ریسک) همراه با ده‌ها زمین بازی تعاملی، آزمون پایان هر فصل و واژه‌نامه دوزبانه آموزش می‌دهد.

## اجرای محلی

پیش‌نیاز: **Node.js 20+** و **pnpm**

```bash
pnpm install
pnpm dev              # اجرای سرور توسعه روی localhost:3000
pnpm build            # ساخت نسخه نهایی (Production)
pnpm start            # اجرای نسخه ساخته‌شده
```

## متغیرهای محیطی برای انتشار (اختیاری)

- `NEXT_PUBLIC_SITE_URL`: آدرس دامنه نهایی سایت شما (مثلاً `https://example.com`). روی Vercel در صورت تنظیم نشدن، دامنه تولیدی پروژه به‌طور خودکار استفاده می‌شود.
- `NEXT_PUBLIC_GA_ID`: شناسه Google Analytics 4 اختصاصی شما (در صورت خالی بودن، آمارگیر غیرفعال است).

---

## English Note & Attribution

This repository is a Persian (Farsi) RTL localization of **[Learn AI Layer by Layer](https://learnai.robennals.org)** originally created by **Rob Ennals** ([robennals/ai-explained](https://github.com/robennals/ai-explained)).

- **Original project:** https://github.com/robennals/ai-explained
- **Original live site:** https://learnai.robennals.org
- **License:** [Apache License 2.0](./LICENSE) (all original copyright and license notices are preserved; files have been translated and adapted for Persian RTL typography, offline Vazirmatn font loading, and Persian glossary matching).
