import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { connectDB } from "@/lib/db";
import { SentEmail } from "@/lib/models/SentEmail";

// GET /api/sent — list sent emails for the current user
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const emails = await SentEmail.find({ userId: session.user.email })
    .sort({ sentAt: -1 })
    .select("subject recipients sentAt previewUrl messageId attachments snippet")
    .lean();

  return NextResponse.json({ emails });
}
