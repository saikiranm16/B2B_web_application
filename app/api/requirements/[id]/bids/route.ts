import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = verifyToken(req);
    const { id } = await context.params;

    const requirement = await prisma.requirement.findUnique({ where: { id } });
    if (!requirement) {
      return NextResponse.json({ error: "Requirement not found" }, { status: 404 });
    }

    if (user.role === "BUYER" && requirement.buyerId !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    return NextResponse.json({ count: 0, total: 0, data: [] });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = verifyToken(req);
    const { id } = await context.params;

    if (user.role !== "SUPPLIER") {
      return NextResponse.json({ error: "Only suppliers can submit bids" }, { status: 403 });
    }

    const requirement = await prisma.requirement.findUnique({ where: { id } });
    if (!requirement) {
      return NextResponse.json({ error: "Requirement not found" }, { status: 404 });
    }

    if (new Date(requirement.closingDatetime).getTime() <= Date.now()) {
      return NextResponse.json({ error: "Bidding window has closed" }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    return NextResponse.json({
      id: `preview-${Date.now()}`,
      requirementId: id,
      ...body,
      status: "SUBMITTED",
      submittedAt: new Date().toISOString(),
      persisted: false,
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
