export default function ChatSection({ rooms, roomId, filters, messages, next, error }) {
  const downloadQuery = new URLSearchParams(filters);
  const nextQuery = new URLSearchParams({ room: roomId, ...filters, before: next || "" });

  return (
    <section className="admin-chat-panel" aria-label="채팅 내역">
      <form className="admin-chat-panel__group" action="/admin/chat" method="get">
        <div className="admin-chat-panel__row">
          <label className="admin-chat-panel__field">
            채팅방{" "}
            <select className="admin-chat-panel__control" name="room" defaultValue={roomId}>
              {!rooms.length && <option value="">-</option>}
              {rooms.map(room => <option key={room.id} value={room.id}>{room.roomName} ({room.id})</option>)}
            </select>
          </label>
          <label className="admin-chat-panel__field">
            날짜 (KST) <input className="admin-chat-panel__control" name="date" type="date" defaultValue={filters.date} />
          </label>
          <label className="admin-chat-panel__field">
            검색 <input className="admin-chat-panel__control" name="q" defaultValue={filters.q} placeholder="메시지, 이름, 이메일, 전공" />
          </label>
          <button className="admin-chat-panel__button" type="submit">조회</button>
          {roomId && !error && (
            <a className="admin-chat-panel__button" href={`/api/chat/rooms/${encodeURIComponent(roomId)}/download?${downloadQuery}`}>다운로드</a>
          )}
        </div>
      </form>
      {error && <p role="alert">{error}</p>}
      {roomId && !messages.length && !error && <p>메시지 없음</p>}
      <ul className="admin-chat-panel__messages">
        {messages.map(({ id, text, createdAt, sender }) => (
          <li className="admin-chat-panel__message" key={id}>
            <p className="admin-chat-panel__metadata">{createdAt} KST · {sender.name} · {sender.email} · {sender.major}</p>
            <p className="admin-chat-panel__text">{text}</p>
          </li>
        ))}
      </ul>
      {next && <a className="admin-chat-panel__button" href={`/admin/chat?${nextQuery}`}>이전 내역</a>}
    </section>
  );
}
