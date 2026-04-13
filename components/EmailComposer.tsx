"use client";

import React, { useState, useEffect } from "react";
import { Send, Minimize2, Maximize2, X, MoreVertical, Trash, Type, Image as ImageIcon, Smile, Link, Lock } from "lucide-react";
import { RecipientSelector } from "./RecipientSelector";
import { FileAttachment } from "./FileAttachment";
import { Recipient } from "@/lib/types";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export interface Attachment {
  file: File;
  id: string;
}

interface EmailComposerProps {
  onSent?: () => void;
  isOpen: boolean;
  onClose: () => void;
  initialDraft?: any;
}

export function EmailComposer({ onSent, isOpen, onClose, initialDraft }: EmailComposerProps) {
  // Original Form State
  const [selectedRecipients, setSelectedRecipients] = useState<Recipient[]>([]);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [sendStatus, setSendStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [statusMsg, setStatusMsg] = useState("");
  const [isMinimized, setIsMinimized] = useState(false);

  // Draft State
  const [draftId, setDraftId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");

  // Load initial draft if provided
  useEffect(() => {
    if (initialDraft && isOpen) {
      setSubject(initialDraft.subject || "");
      setContent(initialDraft.text || "");
      setDraftId(initialDraft._id || null);
      if (initialDraft.recipients) {
        setSelectedRecipients(initialDraft.recipients.map((email: string) => ({ 
          email, 
          name: email.split('@')[0] 
        })));
      }
    }
  }, [initialDraft, isOpen]);

  // Auto-save logic (2s debounce)
  useEffect(() => {
    if (!isOpen || (subject === "" && content === "" && selectedRecipients.length === 0)) return;

    setSaveStatus("saving");
    const timeout = setTimeout(async () => {
      try {
        const draftData = {
          draftId,
          subject,
          text: content,
          recipients: selectedRecipients.map((r) => r.email),
          attachments: attachments.map((a) => ({ filename: a.file.name, size: a.file.size })),
        };

        const res = await fetch("/api/drafts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draftData),
        });

        const data = await res.json();
        if (data.draft?._id) setDraftId(data.draft._id);
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 2000);
      } catch (error) {
        console.error("Draft save error:", error);
        setSaveStatus("idle");
      }
    }, 2000);

    return () => clearTimeout(timeout);
  }, [subject, content, selectedRecipients, attachments, isOpen, draftId]);

  const handleAddAttachments = (files: FileList | null) => {
    if (!files) return;
    const newAttachments = Array.from(files).map((file) => ({
      file,
      id: Math.random().toString(36).substring(7),
    }));
    setAttachments((prev) => [...prev, ...newAttachments]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSend = async () => {
    if (selectedRecipients.length === 0) {
      setStatusMsg("Please add at least one recipient.");
      setSendStatus("error");
      setTimeout(() => setSendStatus("idle"), 3000);
      return;
    }

    setSendStatus("sending");

    try {
      const formData = new FormData();
      formData.append("subject", subject);
      formData.append("content", content);
      formData.append("recipients", JSON.stringify(selectedRecipients.map((r) => r.email)));
      attachments.forEach((a) => formData.append("files", a.file));

      const res = await fetch("/api/send", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Send failed");

      // Delete draft if exists
      if (draftId) {
        await fetch(`/api/drafts?id=${draftId}`, { method: "DELETE" });
      }

      setSendStatus("success");
      setStatusMsg(`Sent successfully!`);
      
      // Reset form
      setSelectedRecipients([]);
      setSubject("");
      setContent("");
      setAttachments([]);
      setDraftId(null);
      onSent?.();
      
      setTimeout(() => {
        setSendStatus("idle");
        onClose();
      }, 1500);
    } catch (error) {
      setSendStatus("error");
      setStatusMsg(error instanceof Error ? error.message : "Failed to send email");
      setTimeout(() => setSendStatus("idle"), 4000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ y: "40%", opacity: 0, scale: 0.95, filter: "blur(8px)" }}
          animate={{ 
            y: isMinimized 
              ? (typeof window !== 'undefined' && window.innerWidth < 768) 
                ? "calc(100dvh - 48px)" // Mobile minimized height
                : "calc(100% - 48px)"  // Desktop minimized height
              : 0, 
            opacity: 1, 
            scale: 1,
            filter: "blur(0px)" 
          }}
          exit={{ y: "40%", opacity: 0, scale: 0.95, filter: "blur(8px)" }}
          transition={{ 
            type: "spring", 
            damping: 30, 
            stiffness: 350,
            mass: 0.8
          }}
          layout
          className={cn(
            "fixed bottom-0 right-0 md:right-8 z-[100] bg-white dark:bg-zinc-900 shadow-[0_20px_50px_rgba(0,0,0,0.3)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col transition-shadow duration-300",
            "w-full h-[100dvh] md:w-[540px] md:h-[600px] md:rounded-t-2xl md:border md:border-gray-200/50 md:dark:border-zinc-800/50",
            isMinimized ? "h-12 md:h-12 pointer-events-auto" : "h-[100dvh] md:h-[600px]"
          )}
        >
          {/* Header */}
          <div 
            className="flex items-center justify-between px-4 py-3 bg-gray-100 dark:bg-zinc-800 md:rounded-t-2xl cursor-pointer" 
            onClick={() => setIsMinimized(!isMinimized)}
          >
            <div className="flex items-center gap-2">
              <span className={cn(
                "w-2 h-2 rounded-full",
                saveStatus === "saving" ? "bg-amber-400 animate-pulse" : 
                saveStatus === "saved" ? "bg-green-500" : "bg-blue-500"
              )} />
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-gray-700 dark:text-zinc-200 truncate max-w-[150px]">
                  {subject || "New Message"}
                </span>
                {saveStatus !== "idle" && (
                  <span className="text-[9px] text-gray-400 font-medium">
                    {saveStatus === "saving" ? "Saving..." : "Saved to drafts"}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <button 
                className="p-1.5 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded transition-colors text-gray-500" 
                onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }}
                title={isMinimized ? "Expand" : "Minimize"}
              >
                {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
              </button>
              <button 
                className="p-1.5 hover:bg-red-500 hover:text-white rounded transition-colors text-gray-500" 
                onClick={(e) => { e.stopPropagation(); onClose(); }}
                title="Discard"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Scrollable Area */}
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <RecipientSelector 
                  selectedRecipients={selectedRecipients} 
                  onChange={setSelectedRecipients} 
                />

                <div className="border-b border-gray-100 dark:border-zinc-800">
                  <input 
                    type="text" 
                    placeholder="Subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-transparent outline-none dark:text-zinc-100 placeholder:text-gray-400"
                  />
                </div>

                <div className="p-4 flex flex-col gap-4">
                  <textarea 
                    placeholder="Compose email"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full min-h-[300px] resize-none bg-transparent outline-none text-sm dark:text-zinc-200 focus:ring-0 ring-offset-0 placeholder:text-gray-400"
                  />
                  
                  <FileAttachment 
                    attachments={attachments}
                    onAdd={handleAddAttachments}
                    onRemove={handleRemoveAttachment}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="px-4 py-4 border-t border-gray-100 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-zinc-900 pb-safe">
                <div className="flex items-center gap-3 w-full sm:auto">
                  <button 
                    onClick={handleSend}
                    disabled={sendStatus === "sending"}
                    className={cn(
                      "flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 py-2.5 rounded-full text-sm font-bold transition-all shadow-lg active:scale-95",
                      sendStatus === "success"
                        ? "bg-green-500 text-white"
                        : sendStatus === "error"
                        ? "bg-red-500 text-white"
                        : "bg-blue-600 hover:bg-blue-700 text-white",
                      sendStatus === "sending" && "opacity-70 cursor-not-allowed"
                    )}
                  >
                    {sendStatus === "sending" ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Send size={18} />
                    )}
                    <span>
                      {sendStatus === "sending" ? "Sending…" : sendStatus === "success" ? "Sent!" : "Send"}
                    </span>
                  </button>

                  <div className="flex items-center gap-1 border-l border-gray-100 dark:border-zinc-800 pl-2">
                    <button title="Formatting" className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg">
                      <Type size={18} />
                    </button>
                    <button title="Emoji" className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg">
                      <Smile size={18} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between w-full sm:w-auto gap-2">
                  <div className="flex items-center gap-1">
                    <button title="More options" className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg">
                      <MoreVertical size={18} />
                    </button>
                    <button title="Discard draft" className="p-2 text-gray-500 hover:bg-red-50 dark:hover:bg-red-900/10 hover:text-red-500 rounded-lg" onClick={async () => {
                      if (confirm("Discard draft?")) {
                        if (draftId) {
                          await fetch(`/api/drafts?id=${draftId}`, { method: "DELETE" });
                        }
                        onClose();
                        setSubject("");
                        setContent("");
                        setSelectedRecipients([]);
                        setAttachments([]);
                        setDraftId(null);
                      }
                    }}>
                      <Trash size={18} />
                    </button>
                  </div>
                  {statusMsg && (
                    <span className={cn(
                      "text-[10px] font-medium truncate max-w-[150px]",
                      sendStatus === "success" ? "text-green-600" : "text-red-500"
                    )}>
                      {statusMsg}
                    </span>
                  )}
                </div>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
