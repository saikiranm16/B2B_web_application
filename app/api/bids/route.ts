import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    verifyToken(req);

    return NextResponse.json({
      count: 0,
      total: 0,
      data: [],
      message: "Bid persistence is ready for schema integration.",
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
