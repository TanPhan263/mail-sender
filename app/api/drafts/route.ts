import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { connectDB } from "@/lib/db";
import { Draft } from "@/lib/models/Draft";

// GET — list drafts
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const drafts = await Draft.find({ userId: session.user.email }).sort({ updatedAt: -1 });
  return NextResponse.json({ drafts });
}

// POST — Create or Update draft
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { draftId, subject, text, recipients, attachments } = await request.json();

  await connectDB();

  let draft;
  if (draftId) {
    draft = await Draft.findOneAndUpdate(
      { _id: draftId, userId: session.user.email },
      { subject, text, recipients, attachments },
      { new: true, upsert: true }
    );
  } else {
    draft = await Draft.create({
      userId: session.user.email,
      subject,
      text,
      recipients,
      attachments,
    });
  }

  return NextResponse.json({ draft });
}

// DELETE — Delete drafts (single or bulk)
export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { ids } = await request.json();
    
    if (!ids || !Array.isArray(ids)) {
      // Fallback for single query param delete if needed, but we'll use bulk mostly
      const { searchParams } = new URL(request.url);
      const id = searchParams.get("id");
      if (!id) return NextResponse.json({ error: "IDs required" }, { status: 400 });
      
      await connectDB();
      await Draft.deleteOne({ _id: id, userId: session.user.email });
      return NextResponse.json({ success: true });
    }

    await connectDB();
    const result = await Draft.deleteMany({
      userId: session.user.email,
      _id: { $in: ids }
    });

    return NextResponse.json({ 
      success: true, 
      count: result.deletedCount 
    });
  } catch (error) {
    console.error("Draft Delete Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
