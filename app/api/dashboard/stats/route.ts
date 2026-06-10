import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = verifyToken(req);

    const [requirementsCount, productsListed] = await Promise.all([
      user.role === "BUYER"
        ? prisma.requirement.count({ where: { buyerId: user.id } })
        : prisma.requirement.count({ where: { status: { not: "draft" } } }),
      user.role === "SUPPLIER"
        ? prisma.product.count({ where: { supplier: { userId: user.id } } })
        : Promise.resolve(0),
    ]);

    return NextResponse.json({
      requirementsCount,
      activeBids: 0,
      connections: 0,
      profileViews: 0,
      productsListed,
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
