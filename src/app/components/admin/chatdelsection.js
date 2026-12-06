"use client";

import { useState } from "react";

function formatChatTime(value) {
  return value.replace("T", " ") + (value.length === 16 ? ":00.000" : ".000");
}

function dayRange(from, through) {
  // Use UTC for calendar arithmetic so browser time zones cannot shift the KST dates.
  const nextDay = new Date(`${through}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  return {
    from: `${from} 00:00:00.000`,
    to: `${nextDay.toISOString().slice(0, 10)} 00:00:00.000`,
  };
}

function MessageSelect({ name, label, messages }) {
  return (
    <select className="admin-chat-panel__control" name={name} aria-label={label} required defaultValue="">
      <option value="">-</option>
      {messages.map(message => (
        <option key={message.id} value={message.id}>
          {message.createdAt} · {message.sender.name} · {message.text.slice(0, 50)}
        </option>
      ))}
    </select>
  );
}

export default function ChatDelSection({ roomId, messages, busy, error, notice, onDelete }) {
  const [startDay, setStartDay] = useState("");
  const [deleteByDate, setDeleteByDate] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  function deleteOne(event) {
    event.preventDefault();
    const id = new FormData(event.currentTarget).get("message");
    onDelete({ kind: "message", id });
  }

  function deleteBetween(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onDelete({ kind: "messages", from: data.get("from"), to: data.get("to") });
  }

  function deleteByRange(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const from = data.get("from");
    const to = data.get("to");
    const range = deleteByDate
      ? dayRange(from, to)
      : { from: formatChatTime(from), to: formatChatTime(to) };
    onDelete({ kind: "time", ...range });
  }

  return (
    <section className="admin-chat-panel admin-chat-panel--delete" aria-label="메시지 삭제">
      {error && <p role="alert">{error}</p>}
      {(busy || notice) && <p role="status">{busy ? "처리 중…" : notice}</p>}
      {!roomId ? <p>채팅방 선택</p> : (
        <>
          <fieldset className="admin-chat-panel__group" aria-label="메시지" disabled={busy || !messages.length}>
            <form className="admin-chat-panel__row" onSubmit={deleteOne}>
              <MessageSelect name="message" label="message" messages={messages} />{" "}
              <button className="admin-chat-panel__button" type="submit">한 건 삭제</button>
            </form>
            <form className="admin-chat-panel__row" onSubmit={deleteBetween}>
              <div className="admin-chat-panel__message-range">
                <label className="admin-chat-panel__field">
                  from <MessageSelect name="from" label="from" messages={messages} />
                </label>
                <label className="admin-chat-panel__field">
                  to <MessageSelect name="to" label="to" messages={messages} />
                </label>
              </div>
              <button className="admin-chat-panel__button" type="submit">선택 범위 삭제</button>
            </form>
          </fieldset>
          <fieldset className="admin-chat-panel__group" aria-label="KST range" disabled={busy}>
            <label className="admin-chat-panel__field">
              <input className="admin-chat-panel__checkbox" type="checkbox" checked={deleteByDate}
                onChange={event => setDeleteByDate(event.target.checked)} />
              Delete by date
            </label>
            <form key={deleteByDate ? "date" : "time"} className="admin-chat-panel__row" onSubmit={deleteByRange}>
              {deleteByDate ? (
                <>
                  <input className="admin-chat-panel__control" name="from" type="date" aria-label="start day (KST)"
                    max="9999-12-30" required value={startDay} onChange={event => setStartDay(event.target.value)} />
                  <span aria-hidden="true">-</span>
                  <input className="admin-chat-panel__control" name="to" type="date" aria-label="end day (KST)"
                    min={startDay || undefined} max="9999-12-30" required />
                </>
              ) : (
                <>
                  <input className="admin-chat-panel__control" name="from" type="datetime-local" aria-label="after (KST)" required />
                  <span aria-hidden="true">-</span>
                  <input className="admin-chat-panel__control" name="to" type="datetime-local" aria-label="before (KST)" required />
                </>
              )}
              <button className="admin-chat-panel__button" type="submit">범위 삭제</button>
            </form>
          </fieldset>
          <fieldset className="admin-chat-panel__group" aria-label="전체 삭제" disabled={busy}>
            <button className="admin-chat-panel__button admin-chat-panel__button--danger" type="button" disabled={busy} onClick={() => {
              if (!confirmClear || busy) return;
              setConfirmClear(false);
              onDelete({ kind: "all" }, null);
            }}>모든 메시지 삭제</button>
            <label>{" "}</label>
            <label className="admin-chat-panel__field">
              <input className="admin-chat-panel__checkbox" type="checkbox" checked={confirmClear}
                onChange={event => setConfirmClear(event.target.checked)} />{" "}
              Confirm
            </label>{" "}
          </fieldset>
        </>
      )}
    </section>
  );
}
