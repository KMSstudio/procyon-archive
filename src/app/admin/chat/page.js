/* @/app/admin/chat/page.js */

// Styles (CSS)
import "@/styles/admin.css";
import "@/styles/components/admin/chatsection.css";
// Next
import { redirect } from "next/navigation";
// Components
import NavBar from "@/app/components/NavBar";
import ChatAdminPanels from "./ChatAdminPanels";
// Constants
import navData from "@/config/navConstant.json";
// Utils
import { getUserv2 } from "@/utils/getUser";
import { fetchAllRooms } from "@/repository/chatRepository";
import { readChatHistory } from "@/utils/chat/adminHistory";

export default async function ChatAdminPage({ searchParams }) {
  const userData = await getUserv2();

  if (!userData?.admin) { redirect("/"); }
  const [rooms, params] = await Promise.all([fetchAllRooms(), searchParams]);
  const roomId = rooms.find(room => room.id === params?.room)?.id
    ?? rooms.find(room => room.id === "general")?.id ?? rooms[0]?.id ?? "";
  const filters = {
    q: typeof params?.q === "string" ? params.q.trim() : "",
    date: typeof params?.date === "string" ? params.date : "",
  };
  const before = typeof params?.before === "string" && params.room === roomId ? params.before : undefined;
  let history = { messages: [], next: null };
  let historyError;
  if (roomId) {
    try {
      history = await readChatHistory(roomId, filters, before);
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      historyError = error.message;
    }
  }

  return (
    <div className="main-container">
      <NavBar navs={navData.navs} />
      <main className="content-container">
        <div className="admin-sections">
          <ChatAdminPanels rooms={rooms.map(({ id, roomName }) => ({ id, roomName }))}
            roomId={roomId} filters={filters} history={history} historyError={historyError} />
        </div>
      </main>
    </div>
  );
}
