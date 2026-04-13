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
    .select("subject recipients sentAt previewUrl messageId attachments snippet text")
    .lean();

  return NextResponse.json({ emails });
}

// DELETE /api/sent — bulk delete sent emails
export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { ids } = await request.json();
    if (!ids || !Array.isArray(ids)) {
      return NextResponse.json({ error: "Invalid IDs" }, { status: 400 });
    }

    await connectDB();
    
    // Only delete emails belonging to the current user
    const result = await SentEmail.deleteMany({
      userId: session.user.email,
      _id: { $in: ids }
    });

    return NextResponse.json({ 
      success: true, 
      count: result.deletedCount 
    });
  } catch (error) {
    console.error("Delete API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
