// Заявка с сайта приходит сообщением в Telegram. Нужны TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID.
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const hits = new Map();

export async function POST(req) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return NextResponse.json({ error: 'off' }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  if (b.website) return NextResponse.json({ ok: true }); // ловушка для ботов
  const [name, contact, message] = [b.name, b.contact, b.message].map((v) => String(v || '').trim().slice(0, 1500));
  if (!name || !contact || !message) return NextResponse.json({ error: 'empty' }, { status: 400 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || '?';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 600000);
  if (recent.length >= 3) return NextResponse.json({ error: 'limit' }, { status: 429 });
  hits.set(ip, [...recent, now]);
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text: `Заявка с сайта\nИмя: ${name}\nКонтакт: ${contact}\n\n${message}` }),
  });
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
}
