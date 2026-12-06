"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import ChatSection from "@/app/components/admin/chatsection";
import ChatDelSection from "@/app/components/admin/chatdelsection";

export default function ChatAdminPanels({ rooms, roomId, filters, history, historyError }) {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function remove(selection, confirmation = "Confirm") {
    if (confirmation && !window.confirm(confirmation)) return;
    const base = `/api/chat/rooms/${encodeURIComponent(roomId)}/messages`;
    const range = new URLSearchParams({ from: selection.from ?? "", to: selection.to ?? "" });
    if (selection.kind === "messages") range.set("by", "message");
    const url = selection.kind === "all" ? `${base}/all`
      : selection.kind === "message" ? `${base}/${encodeURIComponent(selection.id)}`
      : `${base}?${range}`;

    setDeleting(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(url, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "요청에 실패했습니다.");
      setNotice(`메시지 ${result.data.deletedCount}개를 삭제했습니다.`);
      startTransition(() => router.refresh());
    } catch (error) {
      setError(error.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <ChatSection rooms={rooms} roomId={roomId} filters={filters} messages={history.messages}
        next={history.next} error={historyError} />
      <ChatDelSection key={roomId} roomId={roomId} messages={history.messages} busy={deleting || refreshing}
        error={error} notice={notice} onDelete={remove} />
    </>
  );
}
