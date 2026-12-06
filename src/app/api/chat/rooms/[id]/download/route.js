import { NextResponse } from "next/server";
import { getUserv2 } from "@/utils/getUser";
import { fetchRoom } from "@/repository/chatRepository";
import { readChatHistory } from "@/utils/chat/adminHistory";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function failure(error, status) {
  return NextResponse.json({ ok: false, error }, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

async function downloadHistory(id, filters) {
  if (!await fetchRoom(id)) return failure("Chat room not found", 404);
  let page = await readChatHistory(id, filters);
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async pull(controller) {
      while (true) {
        const lines = page.messages.map(message => JSON.stringify(message)).join("\n");
        if (lines) controller.enqueue(encoder.encode(lines + "\n"));
        if (!page.next) {
          controller.close();
          return;
        }
        page = await readChatHistory(id, filters, page.next);
        if (lines) return;
      }
    },
  });
  return new Response(body, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Content-Disposition": `attachment; filename="chat-${id}.ndjson"`,
    },
  });
}

export async function GET(request, { params }) {
  try {
    const user = await getUserv2();
    if (!user.login) return failure("Authentication required", 401);
    if (!user.admin) return failure("Administrator permission required", 403);

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    return await downloadHistory(id, {
      date: searchParams.get("date"),
      q: searchParams.get("q") || "",
    });
  } catch (error) {
    if (error instanceof TypeError) return failure(error.message, 400);
    console.error("Chat download API error:", error);
    return failure("Internal server error", 500);
  }
}
