import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function PUT(req: NextRequest) {
  try {
    const user = verifyToken(req);
    if (user.role !== "BUYER") {
      return NextResponse.json({ error: "Only buyers can accept bids" }, { status: 403 });
    }

    return NextResponse.json({
      status: "AWARDED",
      persisted: false,
      supplierContact: {
        email: "supplier@example.com",
        phone: "Available after persisted bid records are connected",
      },
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
