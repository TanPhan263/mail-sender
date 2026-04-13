import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

export interface GmailMessage {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  fromEmail: string;
  date: string;
  snippet: string;
  isRead: boolean;
  hasAttachment: boolean;
  labelIds: string[];
}

function extractHeader(headers: { name: string; value: string }[], name: string): string {
  return headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value ?? "";
}

function parseFrom(from: string): { name: string; email: string } {
  // Formats: "John Doe <john@example.com>" or just "john@example.com"
  const match = from.match(/^(.*?)\s*<(.+?)>$/);
  if (match) return { name: match[1].trim(), email: match[2].trim() };
  return { name: from, email: from };
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const pageToken = searchParams.get("pageToken") ?? undefined;
  const q = searchParams.get("q") ?? "in:inbox";
  const maxResults = searchParams.get("maxResults") ?? "20";

  try {
    // 1. List message IDs
    const listUrl = new URL("https://gmail.googleapis.com/gmail/v1/users/me/messages");
    listUrl.searchParams.set("maxResults", maxResults);
    listUrl.searchParams.set("q", q);
    if (pageToken) listUrl.searchParams.set("pageToken", pageToken);

    const listRes = await fetch(listUrl.toString(), {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (!listRes.ok) {
      const err = await listRes.json();
      return NextResponse.json({ error: err.error?.message ?? "Gmail API error" }, { status: listRes.status });
    }

    const listData = await listRes.json();
    const messageIds: string[] = (listData.messages ?? []).map((m: { id: string }) => m.id);

    // 2. Batch-fetch message metadata (headers only for speed)
    const messages: GmailMessage[] = await Promise.all(
      messageIds.map(async (id) => {
        const msgRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
          { headers: { Authorization: `Bearer ${session.accessToken}` } }
        );
        const msg = await msgRes.json();

        const headers: { name: string; value: string }[] = msg.payload?.headers ?? [];
        const subject = extractHeader(headers, "Subject") || "(no subject)";
        const fromRaw = extractHeader(headers, "From");
        const date = extractHeader(headers, "Date");
        const { name: fromName, email: fromEmail } = parseFrom(fromRaw);

        const labelIds: string[] = msg.labelIds ?? [];
        const isRead = !labelIds.includes("UNREAD");
        const hasAttachment =
          msg.payload?.parts?.some((p: { mimeType: string }) =>
            p.mimeType === "application/octet-stream" || p.mimeType?.startsWith("application/")
          ) ?? false;

        return {
          id,
          threadId: msg.threadId,
          subject,
          from: fromName,
          fromEmail,
          date,
          snippet: msg.snippet ?? "",
          isRead,
          hasAttachment,
          labelIds,
        };
      })
    );

    return NextResponse.json({
      messages,
      nextPageToken: listData.nextPageToken ?? null,
      resultSizeEstimate: listData.resultSizeEstimate ?? 0,
    });
  } catch (error) {
    console.error("Inbox API error:", error);
    return NextResponse.json({ error: "Failed to fetch inbox" }, { status: 500 });
  }
}
