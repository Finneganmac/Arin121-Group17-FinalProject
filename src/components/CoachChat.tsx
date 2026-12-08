import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowUp, RotateCcw } from "lucide-react";
import type { ChatMessage } from "../types.ts";
import { MarkdownMessage } from "./MarkdownMessage.tsx";

interface CoachChatProps {
  messages: ChatMessage[];
  isLoading: boolean;
  errorMessage: string | null;
  onSendMessage: (text: string) => void;
  onRetryLast: () => void;
}

export function CoachChat({
  messages,
  isLoading,
  errorMessage,
  onSendMessage,
  onRetryLast,
}: CoachChatProps) {
  const [input, setInput] = useState("");
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, errorMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput("");
    onSendMessage(trimmed);
  };

  return (
    <section
      aria-label="Workout planner assistant chat"
      className="flex-1 flex flex-col min-h-[480px] lg:min-h-0 bg-slate-50"
    >
      <div className="px-6 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
        <div className="max-w-3xl w-full mx-auto">
          <h2 className="text-sm font-semibold text-slate-900">
            Workout Coach
          </h2>
          <p className="text-xs text-slate-500">
            Gym routine &amp; nutrition planner
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[92%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? "bg-slate-900 text-white whitespace-pre-wrap"
                      : "bg-white border border-slate-200 text-slate-800 w-full"
                  }`}
                >
                  {msg.isOffTopic && !isUser && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-red-700 mb-2 pb-2 border-b border-slate-200">
                      <AlertTriangle
                        className="w-3.5 h-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Workout Topics Only</span>
                    </div>
                  )}
                  {isUser ? (
                    msg.content
                  ) : (
                    <MarkdownMessage content={msg.content} />
                  )}
                </div>
                <span className="mt-1 text-[11px] text-slate-400 font-mono-num">
                  {msg.timestamp}
                </span>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start">
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-500">
                Reviewing your workout details...
              </div>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center justify-between gap-3"
            >
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={onRetryLast}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium text-red-900 bg-white border border-red-200 rounded-lg hover:bg-red-100 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-slate-200 bg-white shrink-0"
      >
        <div className="max-w-3xl mx-auto flex items-center gap-2">
          <label htmlFor="coach-chat-input" className="sr-only">
            Reply to workout planner assistant
          </label>
          <input
            id="coach-chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Answer here or ask a gym routine question..."
            disabled={isLoading}
            className="flex-1 h-11 px-3.5 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
            className="h-11 px-4 inline-flex items-center justify-center gap-1.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Send</span>
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
}
