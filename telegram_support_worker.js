export default {
  async fetch(request, env) {
    const TOKEN = "8132158144:AAHCDlamuvhdNQTDJ07ulpm60IodqH6414k"; // توکن ربات
    const ADMIN_ID = "8396191716"; // آیدی ادمین

    const update = await request.json().catch(() => null);
    if (!update || !update.message) return new Response("ok");

    const chatId = update.message.chat.id;
    const text = update.message.text || "";

    // شروع ربات
    if (text === "/start") {
      await sendMessage(TOKEN, chatId,
        "سلام 👋\nبه ربات پشتیبانی خوش اومدی\nیکی از گزینه‌ها رو انتخاب کن:",
        {
          keyboard: [
            [{ text: "🛒 ثبت درخواست خرید" }],
            [{ text: "🎧 پشتیبانی مستقیم" }]
          ],
          resize_keyboard: true
        }
      );
      return new Response("ok");
    }

    // ثبت درخواست خرید
    if (text === "🛒 ثبت درخواست خرید") {
      await sendMessage(TOKEN, chatId,
        "✍️ لطفاً درخواست خریدت رو به‌صورت کامل بنویس:");
      await saveState(chatId, "buy");
      return new Response("ok");
    }

    // پشتیبانی مستقیم
    if (text === "🎧 پشتیبانی مستقیم") {
      await sendMessage(TOKEN, chatId,
        "💬 پیام خودت رو بنویس، مستقیم به پشتیبانی ارسال میشه:");
      await saveState(chatId, "support");
      return new Response("ok");
    }

    const state = await getState(chatId);

    // پیام کاربر → ادمین
    if (chatId.toString() !== ADMIN_ID && state) {
      let title = state === "buy" ? "🛒 درخواست خرید" : "🎧 پشتیبانی";

      await sendMessage(TOKEN, ADMIN_ID,
        `${title}\n\n${text}\n\n🆔 ${chatId}`
      );

      await sendMessage(TOKEN, chatId,
        "✅ پیام شما ارسال شد، منتظر پاسخ باشید"
      );

      await clearState(chatId);
    }

    // جواب ادمین
    if (chatId.toString() === ADMIN_ID && text.startsWith("reply")) {
      const parts = text.split(" ");
      const userId = parts[1];
      const msg = parts.slice(2).join(" ");
      await sendMessage(TOKEN, userId, msg);
    }

    return new Response("ok");
  }
};

// ===== ابزارها =====
async function sendMessage(token, chatId, text, replyMarkup = null) {
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      reply_markup: replyMarkup
    })
  });
}

// ذخیره موقت حالت کاربر
const states = new Map();

async function saveState(chatId, state) {
  states.set(chatId.toString(), state);
}

async function getState(chatId) {
  return states.get(chatId.toString());
}

async function clearState(chatId) {
  states.delete(chatId.toString());
}
