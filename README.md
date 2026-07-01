# پازل‌نت نیوز (PuzzleNet News)

خلاصه‌ساز هوشمند کانال‌های تلگرام — با احراز هویت، اشتراک ریالی، و سابقه‌ی خرید.
دیتابیس و بک‌اند: Firebase (Firestore + Authentication + Cloud Functions).
هاست فایل: GitHub Pages (یا هر هاست استاتیک دیگه).

## ساختار پروژه

```
puzzlenet_news/
├── index.html         ← کل سایت (UI + منطق اتصال به Firebase)
├── firestore.rules     ← قوانین امنیتی دیتابیس
├── firebase.json       ← تنظیمات دیپلوی Firebase
└── functions/
    ├── index.js         ← Cloud Function وبهوک تأیید پرداخت
    └── package.json
```

## مرحله ۱ — ساخت پروژه‌ی Firebase (رایگان)

1. برو به [console.firebase.google.com](https://console.firebase.google.com) → Add Project
2. از منوی سمت چپ: **Build → Firestore Database** → Create database → حالت Production
3. **Build → Authentication** → Sign-in method → Email/Password رو Enable کن
4. **Project settings (⚙️) → Your apps → Web app (</>)** رو بساز و مقادیر `firebaseConfig` رو کپی کن

## مرحله ۲ — پر کردن کانفیگ تو `index.html`

نزدیک بالای بخش `<script>` این خطوط رو با مقادیر خودت جایگزین کن:

```js
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
```

## مرحله ۳ — بالا بردن روی GitHub

```bash
cd puzzlenet_news
git init
git add .
git commit -m "Initial commit - PuzzleNet News"
git branch -M main
git remote add origin https://github.com/USERNAME/puzzlenet_news.git
git push -u origin main
```

(`USERNAME` رو با یوزرنیم گیت‌هاب خودت جایگزین کن)

## مرحله ۴ — فعال‌سازی GitHub Pages

Settings → Pages → Source: `main` branch، پوشه‌ی `/ (root)` → Save
آدرس پیش‌فرض: `https://USERNAME.github.io/puzzlenet_news`

برای دامنه‌ی اختصاصی (`ainews.puzzlenet.xyz`):
- همون صفحه‌ی Pages، بخش Custom domain رو پر کن
- تو DNS دامنه، یه رکورد CNAME بساز: `ainews` → `USERNAME.github.io`

## مرحله ۵ — دیپلوی Firestore Rules و Cloud Function

نیاز به Firebase CLI داره (یک‌بار نصب می‌کنی، رایگان):

```bash
npm install -g firebase-tools
firebase login
cd puzzlenet_news
firebase use --add          # پروژه‌ی Firebase خودت رو انتخاب کن
firebase deploy --only firestore:rules
cd functions && npm install && cd ..
firebase functions:config:set puzzlenetpay.webhook_secret="یک-رشته‌ی-تصادفی-طولانی-و-مخفی"
firebase deploy --only functions
```

بعد از دیپلوی، آدرس وبهوک چیزی شبیه این میشه:
`https://REGION-PROJECT_ID.cloudfunctions.net/confirmPayment`

این آدرس + همون `webhook_secret` رو تو تنظیمات پازل‌نت پی به‌عنوان مقصد کال‌بک پرداخت وارد کن.

## نکته‌ی مهم امنیتی

فایل `index.html` فعلاً دکمه‌ی «پرداخت نهایی» رو مستقیم از مرورگر تست می‌کنه (برای دمو). بعد از دیپلوی Cloud Function، این بخش باید به‌جای نوشتن مستقیم روی Firestore، کاربر رو به درگاه واقعی پازل‌نت پی هدایت کنه؛ تأیید نهایی و نوشتن `plan: pro` رو خود `confirmPayment` (با Admin SDK) انجام می‌ده — این همون چیزیه که `firestore.rules` هم اجراش می‌کنه (نوشتن مستقیم plan از کلاینت رد میشه).

## مرحله‌ی بعدی (خارج از این ریپو)

اسکریپت اسکرپر `t.me/s/channelname` که پست‌های واقعی کانال‌ها رو جمع کنه و تو Firestore بریزه، هنوز نوشته نشده — چون نیاز به اجرای دوره‌ای (Cron) داره، بهترین گزینه یه Cloud Function با Scheduler یا یه سرور کوچیک جداست.
