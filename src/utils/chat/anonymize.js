// @/utils/chat/anonymize.js

import "server-only"
import crypto from "crypto";

/**
 * @typedef {import("@/utils/chat/types").Sender} Sender
 * @typedef {import("@/utils/chat/types").ChatMsg} ChatMsg
 * @typedef {import("@/utils/chat/types").AnnChat} AnnChatMsg
 */

const CHAT_ANONYMIZE_SECRET = process.env.CHAT_ANONYMIZE_SECRET;

const ADJECTIVES = [
  "ALFA",
  "BRAVO",
  "CHARLIE",
  "DELTA",
  "ECHO",
  "FOXTROT",
  "GOLF",
  "HOTEL",
  "INDIA",
  "JULIETT",
  "KILO",
  "LIMA",
  "MIKE",
  "NOVEMBER",
  "OSCAR",
  "PAPA",
  "QUEBEC",
  "ROMEO",
  "SIERRA",
  "TANGO",
  "UNIFORM",
  "VICTOR",
  "WHISKEY",
  "XRAY",
  "YANKEE",
  "ZULU"
];

const SCHOLARS = [
  "2",
  "3",
  "5",
  "7",
  "11",
  "13",
  "17",
  "19",
  "23",
  "29",
  "31",
  "37",
  "41",
  "43",
  "47",
  "53",
  "57",
  "59",
  "61",
  "67",
  "71",
  "73",
  "79",
  "83",
  "89",
  "97",
];

/**
 * 送信者情報から匿名識別用ハッシュを生成します。
 *
 * @param {Sender} sender
 * @returns {string}
 */
export function hashSender(sender) {
  if (!sender?.email) {
    throw new Error("sender.email is required" ); }
  if (!CHAT_ANONYMIZE_SECRET) {
    throw new Error("CHAT_ANONYMIZE_SECRET is not configured"); }
  const payload = JSON.stringify({
    email: sender.email,
    name: sender.name || 'blank',
    major: sender.major || 'blank',
  });
  return crypto
    .createHmac("sha256", CHAT_ANONYMIZE_SECRET)
    .update(payload)
    .digest("hex");
}

/**
 * ハッシュ値から決定的なニックネームを生成します。
 * 同じハッシュ値に対しては常に同じニックネームを返します。
 *
 * @param {string} hash
 * @returns {string}
 */
export function createNickname(hash) {
  if (!hash) {
    throw new Error("hash is required"); }
  const adjectiveValue = parseInt(hash.slice(0, 8), 16);
  const scholarValue = parseInt(hash.slice(8, 16), 16);
  const adjective =
    ADJECTIVES[adjectiveValue % ADJECTIVES.length];
  const scholar =
    SCHOLARS[scholarValue % SCHOLARS.length];
  return `${adjective}${scholar}`;
}

/**
 * 送信者情報を匿名化します。
 *
 * @param {Sender} sender
 * @returns {AnnSender}
 */
export function anonymizeSender(sender) {
  if (!sender) {
    throw new Error("sender is required"); }
  const hash = hashSender(sender);
  const nickname = createNickname(hash);
  return { hash, nickname, major: sender.major };
}

/**
 * チャットメッセージを匿名化します。
 *
 * @param {ChatMsg} chat
 * @returns {AnnChatMsg}
 */
export function anonymizeChat(chat) {
  if (!chat?.sender) {
    throw new Error("chat.sender is required"); }
  return { ...chat, sender: anonymizeSender(chat.sender) };
}
