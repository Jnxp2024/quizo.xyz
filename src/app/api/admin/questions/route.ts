import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function isAdmin() {
  const session = await auth();
  if (!session) return false;
  const profile = await prisma.profile.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });
  return profile?.role === "admin";
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const questions = await prisma.question.findMany({
    include: { category: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ questions });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await request.json();

  try {
    const question = await prisma.question.create({
      data: {
        type: body.type,
        questionText: body.question_text,
        categoryId: body.category_id,
        difficulty: body.difficulty,
        options: body.options,
        correctAnswer: body.correct_answer,
        timeLimitSeconds: body.time_limit_seconds,
        explanation: body.explanation,
      },
    });

    return NextResponse.json({ question });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing question id" }, { status: 400 });
  }

  await prisma.question.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
