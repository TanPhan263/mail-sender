import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI environment variable in .env.local'
  );
}

export async function connectDB() {
  if (mongoose.connection.readyState >= 1) {
    return mongoose.connection;
  }

  return mongoose.connect(MONGODB_URI, {
    bufferCommands: false,
    // @ts-ignore - Handle corporate proxy SSL issue
    tlsAllowInvalidCertificates: true,
    serverSelectionTimeoutMS: 60000, // 60s
    connectTimeoutMS: 60000,         // 60s
    socketTimeoutMS: 60000          // 60s
  });
}
