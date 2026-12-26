import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

export function createTelegram({ token, fetch: f = fetch, base = 'https://api.telegram.org' }) {
  async function call(method, body, timeout = 120_000) {
    const form = body instanceof FormData;
    let r;
    // The bot token is part of the address, so network errors are rewritten before they can reach a log.
    try { r = await f(`${base}/bot${token}/${method}`, { method: 'POST', headers: form ? {} : { 'Content-Type': 'application/json' }, body: form ? body : JSON.stringify(body || {}), signal: AbortSignal.timeout(timeout) }); } catch (e) { throw new Error(`Telegram ${method}: ${e.name}`); }
    const j = await r.json().catch(() => ({}));
    if (!j.ok) throw new Error(`Telegram ${method}: ${j.description || r.status}`);
    return j.result;
  }
  const buttons = (rows) => (rows ? { reply_markup: { inline_keyboard: rows.map((row) => row.map(([text, data]) => ({ text, callback_data: data }))) } } : {});
  return {
    call,
    send: (chat, text, rows) => call('sendMessage', { chat_id: chat, text: text.slice(0, 4096), link_preview_options: { is_disabled: true }, ...buttons(rows) }),
    /** Video or photo file (Telegram bots can send up to 50 MB). */
    async sendMedia(chat, path, caption) {
      const video = /\.mp4$/i.test(path), fd = new FormData();
      fd.append('chat_id', String(chat)); if (caption) fd.append('caption', caption.slice(0, 1024));
      if (video) fd.append('supports_streaming', 'true');
      fd.append(video ? 'video' : 'photo', new Blob([await readFile(path)]), basename(path));
      return call(video ? 'sendVideo' : 'sendPhoto', fd, 300_000);
    },
    answer: (id, text) => call('answerCallbackQuery', { callback_query_id: id, text: (text || '').slice(0, 190) }),
    clearButtons: (chat, msg) => call('editMessageReplyMarkup', { chat_id: chat, message_id: msg, reply_markup: { inline_keyboard: [] } }).catch(() => {}),
    updates: (offset, wait = 50) => call('getUpdates', { offset, timeout: wait, allowed_updates: ['message', 'callback_query'] }, (wait + 15) * 1000),
  };
}
