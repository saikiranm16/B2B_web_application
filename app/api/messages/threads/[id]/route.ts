import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = verifyToken(req);
    const body = await req.json().catch(() => ({}));
    const messageBody = typeof body.body === "string" ? body.body.trim() : "";

    if (!messageBody) {
      return NextResponse.json({ error: "Message body is required" }, { status: 400 });
    }

    return NextResponse.json({
      message: {
        id: `preview-${Date.now()}`,
        body: messageBody,
        senderId: user.id,
        senderName: "You",
        createdAt: new Date().toISOString(),
      },
      persisted: false,
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
