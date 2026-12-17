import React, { useEffect, useRef, useState } from 'react';
import { Headset, Mail, Phone, Send, X } from 'lucide-react';
import {
  PRODUCTS,
  formatEUR,
  getProductName,
  getPublicPrice,
  type Product,
} from '../data/catalog';
import type { Lang, Translations } from '../data/i18n';
import { FutbolmaniaCircleEmblem } from './BrandMark';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  productIds?: string[];
}

interface AssistantWidgetProps {
  lang: Lang;
  t: Translations;
  activeTab: string;
  cartCount: number;
  activeProductId?: string | null;
  onOpenProduct: (product: Product) => void;
  onGoSupport: () => void;
}

export const AssistantWidget: React.FC<AssistantWidgetProps> = ({
  lang,
  t,
  activeTab,
  cartCount,
  activeProductId = null,
  onOpenProduct,
  onGoSupport,
}) => {
  const [open, setOpen] = useState(false);
  const [nudgeVisible, setNudgeVisible] = useState(false);
  const [nudgeIndex, setNudgeIndex] = useState(0);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: t.assistantGreeting },
  ]);
  const logRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [{ role: 'assistant', text: t.assistantGreeting }];
      }
      return prev;
    });
  }, [t.assistantGreeting]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Show gentle nudge after 10s on load, then every 5 minutes (300000ms)
  useEffect(() => {
    let hideTimeout: number | undefined;
    const triggerNudge = () => {
      if (document.hidden) return;
      setNudgeVisible(true);
      setNudgeIndex((prev) => prev + 1);
      window.clearTimeout(hideTimeout);
      hideTimeout = window.setTimeout(() => setNudgeVisible(false), 10000);
    };

    const initialTimer = window.setTimeout(() => {
      if (!open) triggerNudge();
    }, 10000);

    const intervalTimer = window.setInterval(() => {
      if (!open) triggerNudge();
    }, 300000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalTimer);
      window.clearTimeout(hideTimeout);
    };
  }, [open]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    const nextMessages: Message[] = [...messages, { role: 'user', text: clean }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 16000);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: clean,
          lang,
          history: nextMessages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
          context: { activeTab, cartCount, activeProductId },
        }),
      });

      const raw = await res.text();
      let data: { reply?: string; suggestedProductIds?: string[]; error?: string } = {};
      try {
        data = JSON.parse(raw);
      } catch {
        data = { error: raw || 'Error de formato en el asistente.' };
      }

      if (!res.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: data.error || 'No se pudo conectar con el asistente.' },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: data.reply || '',
            productIds: data.suggestedProductIds || [],
          },
        ]);
      }
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: isAbort
            ? 'La consulta ha tardado demasiado. Inténtalo de nuevo o contacta abajo con Atención al Cliente.'
            : 'Error de red al consultar el asistente.',
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const currentNudge = t.assistantNudges[nudgeIndex % t.assistantNudges.length];

  return (
    <>
      {!open && nudgeVisible && (
        <div
          role="status"
          onClick={() => {
            setNudgeVisible(false);
            setOpen(true);
          }}
          className="fixed bottom-[86px] right-[78px] z-30 max-w-[230px] cursor-pointer rounded-2xl rounded-br-xs border border-neutral-800 bg-[#090909] px-3.5 py-2.5 text-xs font-medium leading-snug text-white shadow-xl animate-view-in lg:bottom-8 lg:right-[84px]"
        >
          {currentNudge}
        </div>
      )}

      {open && (
        <>
          <div
            className="fixed inset-0 z-30 bg-transparent"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <section
            aria-label="Futbolmania Assistant"
            className="fixed bottom-[86px] right-3 z-40 flex max-h-[60dvh] w-[min(390px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-[#111111] animate-sheet-in lg:bottom-24 lg:right-6"
          >
          <div className="flex items-center justify-between bg-[#090909] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <FutbolmaniaCircleEmblem size={32} />
              <div>
                <div className="font-display text-base font-black uppercase leading-none tracking-tight text-white">
                  Futbolmania
                </div>
                <div className="mt-0.5 text-[11px] text-neutral-300">{t.assistantSubtitle}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-300 hover:bg-neutral-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={logRef} className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs sm:text-sm">
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    msg.role === 'user'
                      ? 'rounded-br-xs bg-[#EBE717] font-semibold text-[#090909]'
                      : 'rounded-bl-xs bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.productIds && msg.productIds.length > 0 && (
                  <div className="mt-2 flex w-full flex-col gap-1.5">
                    {msg.productIds.map((pid) => {
                      const prod = PRODUCTS.find((p) => p.id === pid);
                      if (!prod) return null;
                      const price = getPublicPrice(prod.variants[0]);
                      const displayName = getProductName(prod, lang);
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => onOpenProduct(prod)}
                          className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-white p-2 text-left transition-colors hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900"
                        >
                          <img
                            src={prod.image}
                            alt={displayName}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              const fallback = prod.fallbackImage;
                              if (fallback && e.currentTarget.src !== new URL(fallback, window.location.origin).href) {
                                e.currentTarget.src = fallback;
                              }
                            }}
                            className="h-11 w-11 shrink-0 rounded-lg bg-[#F4F4F0] object-contain p-1"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[10px] font-bold uppercase text-neutral-500">
                              {prod.brand} · {prod.id}
                            </div>
                            <div className="truncate text-xs font-bold text-neutral-950 dark:text-white">
                              {displayName}
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <div className="text-xs font-black tabular-nums text-neutral-950 dark:text-[#EBE717]">
                              {formatEUR(price, lang)}
                            </div>
                            <div className="text-[10px] font-bold underline">{t.assistantViewProduct}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="inline-block rounded-2xl bg-neutral-100 px-3.5 py-2 text-xs text-neutral-500 dark:bg-neutral-800 dark:text-neutral-300">
                {t.assistantThinking}
              </div>
            )}
          </div>

          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-neutral-100 px-3 py-2 dark:border-neutral-800">
            {t.assistantQuickPrompts.map((qp) => (
              <button
                key={qp.label}
                type="button"
                onClick={() => sendMessage(qp.prompt)}
                className="shrink-0 rounded-lg bg-neutral-100 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-800 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
              >
                {qp.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-neutral-100 bg-neutral-50 px-3 py-1.5 text-[11px] font-semibold text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            <span className="truncate">{t.supportChatLabel}</span>
            <div className="flex items-center gap-2">
              <a href="tel:830830000" className="font-bold underline text-neutral-950 dark:text-[#EBE717]">
                830 83 00 00
              </a>
              <span>·</span>
              <a href="mailto:atencioncliente@futbolmania.com" className="font-bold underline text-neutral-950 dark:text-[#EBE717]">
                Email
              </a>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-neutral-200 p-2.5 dark:border-neutral-800"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.assistantPlaceholder}
              className="h-10 min-w-0 flex-1 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={t.assistantSend}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBE717] text-[#090909] transition-transform active:scale-95 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          </section>
        </>
      )}

      <button
        type="button"
        onClick={() => {
          setNudgeVisible(false);
          setOpen((prev) => !prev);
        }}
        aria-label="Futbolmania Assistant"
        className="assistant-pulse fixed bottom-[76px] right-3.5 z-30 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#090909] shadow-xl transition-transform active:scale-90 lg:bottom-6 lg:right-6"
      >
        <FutbolmaniaCircleEmblem size={54} />
      </button>
    </>
  );
};
