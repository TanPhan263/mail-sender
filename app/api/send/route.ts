import { authOptions } from '@/auth';
import { connectDB } from '@/lib/db';
import { SentEmail } from '@/lib/models/SentEmail';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const subject = (formData.get('subject') as string) || '(no subject)';
    const content = (formData.get('content') as string) || '';
    const recipients: string[] = JSON.parse(
      formData.get('recipients') as string
    );

    if (!recipients || recipients.length === 0) {
      return NextResponse.json(
        { success: false, error: 'At least one recipient is required' },
        { status: 400 }
      );
    }

    // ── 1. Create Transporter using App Password from ENV ──
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GOOGLE_EMAIL,
        pass: process.env.GOOGLE_APP_PASSWORD,
      },
      tls: {
        // Essential for corporate proxy / SSL inspection environments
        rejectUnauthorized: false
      }
    });

    // ── 2. Collect attachment metadata (files from FormData) ──
    const attachmentFiles = formData.getAll('files') as File[];

    // Prepare attachments for nodemailer
    const nodemailerAttachments = await Promise.all(
      attachmentFiles.map(async (f) => {
        const arrayBuffer = await f.arrayBuffer();
        return {
          filename: f.name,
          content: Buffer.from(arrayBuffer)
        };
      })
    );

    const attachmentMeta = attachmentFiles.map((f) => ({
      filename: f.name,
      size: f.size
    }));

    // ── 3. Send via nodemailer ──
    const info = await transporter.sendMail({
      from: `"${session.user.name ?? 'MailSender'}" <${process.env.GOOGLE_EMAIL}>`,
      to: recipients.join(', '),
      subject,
      text: content,
      html: `<div style="font-family:sans-serif;white-space:pre-wrap;">${content.replace(/\n/g, '<br>')}</div>`,
      attachments: nodemailerAttachments
    });

    // ── 4. Save to MongoDB ──
    // Note: previewUrl is empty for real Gmail sending
    const previewUrl = '';

    // ── 5. Save to MongoDB ──
    await connectDB();
    await SentEmail.create({
      userId: session.user.email,
      userEmail: session.user.email,
      userName: session.user.name ?? '',
      subject,
      text: content,
      html: `<div style="font-family:sans-serif;white-space:pre-wrap;">${content.replace(/\n/g, '<br>')}</div>`,
      recipients,
      attachments: attachmentMeta,
      previewUrl,
      messageId: info.messageId,
      sentAt: new Date()
    });

    return NextResponse.json({
      success: true,
      message: `Email sent to ${recipients.length} recipient(s)`,
      previewUrl,
      messageId: info.messageId
    });
  } catch (error) {
    console.error('Email API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send email' },
      { status: 500 }
    );
  }
}
