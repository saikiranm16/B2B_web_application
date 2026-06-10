import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function PUT(req: NextRequest) {
  try {
    const user = verifyToken(req);
    if (user.role !== "BUYER") {
      return NextResponse.json({ error: "Only buyers can shortlist bids" }, { status: 403 });
    }

    return NextResponse.json({ status: "SHORTLISTED", persisted: false });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
