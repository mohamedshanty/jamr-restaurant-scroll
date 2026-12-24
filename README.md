# جمر — موقع مطعم برجر وبيتزا (سكرول سينمائي)

اسم تجريبي (demo): **جمر**. موقع عربي RTL، Next.js 15 + React 19 + GSAP ScrollTrigger + Lenis.
الفيديو يُقاد بالسكرول (currentTime) — برجر يتجمع طبقة طبقة، بيتزا تطير وتنزل، جبنة تمغط، وهيرو أخير برجر بجانب بيتزا.

## التشغيل محلياً
```bash
npm install
npm run dev        # تطوير
npm run build && npm run start -- -p 3210   # إنتاج محلي
```

## الأصول
- `public/video/journey-desktop.mp4` — 1280x720، ~3.3MB، keyframe كل 6 فريمات
- `public/video/journey-mobile.mp4` — 720x1280 (مبطّن بخلفية #0b0b0b مطابقة للفيديو)، ~1.2MB
- بوسترز من ثانية 1.2، صورة أخيرة وOG 1200x630 في `public/images/`

الأسعار غير مخترعة: «السعر عند الطلب». طلب واتساب: wa.me/972597867603.
لم يُرفع على GitHub ولم يُنشر — قرار النشر لمحمد.
