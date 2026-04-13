import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { connectDB } from "@/lib/db";
import { SentEmail } from "@/lib/models/SentEmail";
import { Draft } from "@/lib/models/Draft";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  if (!q) {
    return NextResponse.json({ results: [] });
  }

  await connectDB();

  // Case-insensitive regex search
  const query = {
    userId: session.user.email,
    $or: [
      { subject: { $regex: q, $options: "i" } },
      { text: { $regex: q, $options: "i" } },
      { recipients: { $regex: q, $options: "i" } },
    ],
  };

  try {
    const [sentEmails, drafts] = await Promise.all([
      SentEmail.find(query).sort({ sentAt: -1 }).lean(),
      Draft.find(query).sort({ updatedAt: -1 }).lean(),
    ]);

    // Unify results with types
    const results = [
      ...sentEmails.map((item: any) => ({ ...item, type: "sent" })),
      ...drafts.map((item: any) => ({ ...item, type: "draft" })),
    ].sort((a, b) => {
      const dateA = new Date(a.sentAt || a.updatedAt).getTime();
      const dateB = new Date(b.sentAt || b.updatedAt).getTime();
      return dateB - dateA;
    });

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Search API Error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
