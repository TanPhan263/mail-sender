import mongoose, { Schema, Document } from "mongoose";

export interface IDraft extends Document {
  userId: string;
  subject: string;
  text: string;
  recipients: string[];
  attachments: { filename: string; size: number; content?: string }[];
  updatedAt: Date;
}

const DraftSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    subject: { type: String, default: "" },
    text: { type: String, default: "" },
    recipients: { type: [String], default: [] },
    attachments: [
      {
        filename: String,
        size: Number,
        content: String, // Base64 or reference URL if stored in S3/GridFS
      },
    ],
  },
  { timestamps: true }
);

export const Draft = mongoose.models.Draft || mongoose.model<IDraft>("Draft", DraftSchema);
