import { sendTelegramMessage } from "@/lib/telegram";

export async function POST() {
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!chatId || !process.env.TELEGRAM_BOT_TOKEN) {
    return Response.json({ success: false, message: "تنظیمات تلگرام کامل نیست." }, { status: 503 });
  }
  const { success } = await sendTelegramMessage("تست اتصال پنل مدیریت داروخانه");
  return Response.json({ success, message: success ? "ارسال شد." : "ارسال پیام انجام نشد." },
    { status: success ? 200 : 502 });
}
