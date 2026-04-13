"use client";

import React from "react";
import { Paperclip, X, FileText, Image as ImageIcon, Film } from "lucide-react";
import { cn } from "@/lib/utils";

interface Attachment {
  file: File;
  id: string;
}

interface FileAttachmentProps {
  attachments: Attachment[];
  onAdd: (files: FileList | null) => void;
  onRemove: (id: string) => void;
}

export function FileAttachment({ attachments, onAdd, onRemove }: FileAttachmentProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <ImageIcon size={16} />;
    if (type.startsWith("video/")) return <Film size={16} />;
    return <FileText size={16} />;
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {attachments.map((attachment) => (
          <div 
            key={attachment.id}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-lg group animate-in slide-in-from-bottom-1 duration-200"
          >
            <div className="text-blue-500">
              {getFileIcon(attachment.file.type)}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-medium text-gray-700 dark:text-zinc-200 truncate max-w-[120px]">
                {attachment.file.name}
              </span>
              <span className="text-[10px] text-gray-400">
                {formatSize(attachment.file.size)}
              </span>
            </div>
            <button 
              onClick={() => onRemove(attachment.id)}
              className="p-1 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-full transition-colors opacity-0 group-hover:opacity-100"
            >
              <X size={12} className="text-gray-500" />
            </button>
          </div>
        ))}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => onAdd(e.target.files)}
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="self-start flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg transition-all"
      >
        <Paperclip size={18} />
        <span>Attach files</span>
      </button>
    </div>
  );
}
