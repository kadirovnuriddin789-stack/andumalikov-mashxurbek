import React, { useEffect, useRef, useState } from 'react';
import { Send, RotateCcw, AlertCircle } from 'lucide-react';
import type { ChatMessage } from '../types';
import { generateId } from '../utils/storage';

interface AiMentorPanelProps {
  courseContext?: string;
  userContext?: string;
  title?: string;
  subtitle?: string;
  suggestedPrompts?: string[];
  compact?: boolean;
}

const DEFAULT_PROMPTS = [
  'Qaysi kursdan boshlaganim maʼqul?',
  'Sunʼiy intellektga toʻgʻri savol berish formulasini tushuntiring',
  'Python dasturlashni 1 oyda oʻrganish rejasini tuzing',
  'Mening sotib olgan kurslarim haqida maʼlumot bering',
];

export function AiMentorPanel({
  courseContext,
  userContext,
  title = 'Sunʼiy intellekt ustoz',
  subtitle = 'Kurs tanlash, mavzularni sodda tushuntirish va amaliy mashqlar boʻyicha savol bering.',
  suggestedPrompts = DEFAULT_PROMPTS,
  compact = false,
}: AiMentorPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Assalomu alaykum! Men Bilim AI ustozingizman. Sizga mos oʻquv kursini tanlash, mavzularni tushunish yoki amaliy topshiriq bajarishda yordam beraman. Nima haqida gaplashamiz?',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setLastFailedPrompt(null);
    setInput('');

    const userMsg: ChatMessage = {
      id: generateId('msg'),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const historyPayload = messages
      .filter((m) => !m.isError && m.id !== 'welcome')
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          courseContext,
          userContext,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Javob olib boʻlmadi. Qayta urinib koʻring.');
      }

      const aiMsg: ChatMessage = {
        id: generateId('msg'),
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      const errText =
        err instanceof Error
          ? err.message
          : 'Tarmoq xatosi yuz berdi. Qayta urinib koʻring.';
      setLastFailedPrompt(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: generateId('err'),
          role: 'assistant',
          content: errText,
          timestamp: new Date().toISOString(),
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setLastFailedPrompt(null);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content:
          'Yangi suhbat boshlandi. Istalgan kurs yoki mavzu boʻyicha savolingizni yozing.',
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div
      className={`flex flex-col rounded-xl border border-slate-200 bg-white ${
        compact ? 'h-[480px]' : 'h-[580px]'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-[#0F172A]">{title}</h3>
          <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Suhbatni tozalash"
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 whitespace-nowrap cursor-pointer transition-colors hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Yangilash</span>
        </button>
      </div>

      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.isError
                    ? 'border border-red-200 bg-red-50 text-red-900'
                    : isUser
                      ? 'bg-[#0B57D0] text-white'
                      : 'border border-slate-200 bg-slate-50 text-[#0F172A]'
                }`}
              >
                {msg.isError && (
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-red-700">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>Xatolik</span>
                  </div>
                )}
                {msg.content}
                {msg.isError && lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => void sendMessage(lastFailedPrompt)}
                    className="mt-2 block text-xs font-semibold text-red-800 underline underline-offset-2 cursor-pointer"
                  >
                    Qayta yuborish
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              Javob tayyorlanmoqda...
            </div>
          </div>
        )}
      </div>

      {/* Quick prompts */}
      {messages.length <= 2 && suggestedPrompts.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3">
          {suggestedPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => void sendMessage(prompt)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 cursor-pointer transition-colors hover:border-[#0B57D0] hover:text-[#0B57D0] disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2.5 border-t border-slate-200 p-3.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Savolingizni oʻzbek tilida yozing..."
          maxLength={2000}
          disabled={loading}
          aria-label="AI ustozga savol"
          className="h-11 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 outline-none transition-colors focus:border-[#0B57D0] focus:ring-2 focus:ring-[#0B57D0]/15 disabled:bg-slate-50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Yuborish"
          className="flex h-11 items-center gap-2 rounded-lg bg-[#0B57D0] px-4 text-sm font-medium text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#0842A0] disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Yuborish</span>
        </button>
      </form>
    </div>
  );
}
