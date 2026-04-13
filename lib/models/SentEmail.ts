import mongoose, { Schema, model, models, Document } from "mongoose";

export interface ISentEmail extends Document {
  userId: string;        // NextAuth session user email (acts as user identifier)
  userEmail: string;
  userName: string;
  subject: string;
  text: string;
  html: string;
  recipients: string[];  // List of recipient emails
  attachments: { filename: string; size: number }[];
  previewUrl: string;    // Ethereal preview URL from nodemailer.getTestMessageUrl()
  messageId: string;     // SMTP messageId
  sentAt: Date;
}

const SentEmailSchema = new Schema<ISentEmail>(
  {
    userId: { type: String, required: true, index: true },
    userEmail: { type: String, required: true },
    userName: { type: String, default: "" },
    subject: { type: String, default: "(no subject)" },
    text: { type: String, default: "" },
    html: { type: String, default: "" },
    recipients: { type: [String], required: true },
    attachments: {
      type: [{ filename: String, size: Number }],
      default: [],
    },
    previewUrl: { type: String, default: "" },
    messageId: { type: String, default: "" },
    sentAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Prevent model re-compilation during Next.js hot-reload
export const SentEmail =
  models.SentEmail || model<ISentEmail>("SentEmail", SentEmailSchema);
