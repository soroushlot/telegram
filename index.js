require('dotenv').config();
const express = require('express');

// ── config
const BOT_TOKEN = process.env.BOT_TOKEN;                 // از BotFather
const API = `https://api.telegram.org/bot${BOT_TOKEN}`;
const PORT = process.env.PORT || 3000;

// Render آدرس سرویس رو تو env میذاره؛ برای Replit هم BASE_URL رو دستی ست کن
const BASE_URL = process.env.BASE_URL || process.env.RENDER_EXTERNAL_URL;

if (!BOT_TOKEN) {
  console.error('❌ BOT_TOKEN تنظیم نشده.');
  process.exit(1);
}

const app = express();
app.use(express.json());

// health
app.get('/', (req, res) => res.send('OK'));

// مسیر وبهوک (ساده و امن‌تر: استفاده از توکن داخل مسیر)
app.post(`/webhook/${BOT_TOKEN}`, async (req, res) => {
  try {
    const upd = req.body || {};
    const msg = upd.message || (upd.callback_query && upd.callback_query.message);
    const chatId = msg?.chat?.id;
    const text = (upd.message?.text || upd.callback_query?.data || '').trim();

    if (chatId) {
      if (text === '/start')      await sendMessage(chatId, 'سلام! بات فعاله ✅');
      else if (text === '/whoami') await sendMessage(chatId, `chat_id: ${chatId}`);
      else                         await sendMessage(chatId, 'دستور ناشناخته. /start رو بزن 🌱');
    }
    res.sendStatus(200);
  } catch (e) {
    console.error('webhook error:', e);
    res.sendStatus(200); // همیشه 200 بدیم تا تلگرام قطع نکنه
  }
});

async function sendMessage(chatId, text) {
  await fetch(`${API}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify({ chat_id: chatId, text })
  });
}

// ست‌کردن وبهوک (خودکار بعد از روشن‌شدن سرور)
async function setWebhook(baseUrl) {
  if (!baseUrl) {
    console.log('ℹ️ BASE_URL مشخص نیست؛ وبهوک رو دستی ست کن.');
    return;
  }
  const webhookUrl = `${baseUrl}/webhook/${BOT_TOKEN}`;
  const res = await fetch(`${API}/setWebhook`, {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify({ url: webhookUrl })
  });
  const data = await res.json();
  console.log('setWebhook →', data);
}

app.listen(PORT, () => {
  console.log('🚀 server listening on', PORT);
  setWebhook(BASE_URL);
});
