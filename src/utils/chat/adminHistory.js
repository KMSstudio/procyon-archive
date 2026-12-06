import "server-only";
import { fetchMessagesByCursor } from "@/repository/chatRepository";

export function getDateRange(date) {
  if (!date) return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new TypeError("Invalid date");
  // UTC is used for calendar arithmetic. The resulting boundaries are interpreted as KST.
  const nextDay = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(nextDay.getTime()) || nextDay.toISOString().slice(0, 10) !== date) {
    throw new TypeError("Invalid date");
  }
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  if (nextDay.getUTCFullYear() > 9999) throw new TypeError("Date is outside the supported range");
  return { from: `${date} 00:00:00.000`, to: `${nextDay.toISOString().slice(0, 10)} 00:00:00.000` };
}

export async function readChatHistory(roomId, { q = "", date = "" } = {}, before) {
  const range = getDateRange(date);
  const term = q.trim().toLowerCase();
  const messages = [];
  let cursor = before;

  // Bound each search request while allowing the user to continue through older history.
  for (let scanned = 0; scanned < 10; scanned++) {
    const page = await fetchMessagesByCursor(roomId, { before: cursor, limit: 50, range });
    for (const message of page.messages.slice().reverse()) {
      const { text, sender } = message;
      if ([text, sender.name, sender.email, sender.major].some(value => value.toLowerCase().includes(term))) {
        messages.push(message);
      }
    }
    cursor = page.hasMore ? page.cursor.oldest : null;
    if (!cursor || messages.length >= 50) break;
  }

  return { messages, next: cursor };
}

