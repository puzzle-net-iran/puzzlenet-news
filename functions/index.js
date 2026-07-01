const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

/**
 * وبهوک تأیید پرداخت — پازل‌نت پی بعد از تأیید واقعی تراکنش این آدرس رو صدا می‌زنه.
 * این تابع تنها جایی‌ست که مجاز به نوشتن plan='pro' روی Firestore هست
 * (چون Firestore Rules نوشتن مستقیم این فیلد از مرورگر رو بسته‌ن).
 *
 * آدرس بعد از دیپلوی چیزی شبیه این میشه:
 * https://REGION-PROJECT_ID.cloudfunctions.net/confirmPayment
 *
 * این آدرس رو تو تنظیمات Webhook پازل‌نت پی وارد کن.
 */
exports.confirmPayment = functions.https.onRequest(async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  // 🔒 اعتبارسنجی درخواست: باید مطمئن بشیم درخواست واقعاً از پازل‌نت پی اومده،
  // نه از یه مرورگر یا سرویس دیگه. مقدار PUZZLENETPAY_WEBHOOK_SECRET رو موقع
  // دیپلوی تنظیم کن (پایین‌تر تو README توضیح داده شده).
  const secret = req.headers["x-webhook-secret"];
  if (secret !== functions.config().puzzlenetpay?.webhook_secret) {
    return res.status(401).send("Unauthorized");
  }

  const { uid, plan, amount, durationDays } = req.body;
  if (!uid || !plan || !amount) {
    return res.status(400).send("Missing fields: uid, plan, amount are required");
  }

  try {
    const expires = new Date();
    expires.setDate(expires.getDate() + (durationDays || 30));

    const userRef = admin.firestore().collection("users").doc(uid);
    await userRef.set(
      { plan, plan_expires_at: expires.toISOString() },
      { merge: true }
    );
    await userRef.collection("purchases").add({
      plan,
      amount,
      currency: "IRR",
      date: new Date().toISOString(),
      method: "puzzlenetpay",
    });

    return res.status(200).send({ ok: true, plan_expires_at: expires.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).send("Internal error");
  }
});
