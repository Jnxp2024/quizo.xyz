import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const leaderboard = await prisma.profile.findMany({
    orderBy: { totalPoints: "desc" },
    take: 100,
    select: {
      id: true,
      username: true,
      displayName: true,
      totalPoints: true,
    },
  });

  return NextResponse.json({ leaderboard });
}
