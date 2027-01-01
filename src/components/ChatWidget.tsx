"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { formatFetchedAtEs } from "@/lib/amazon-creators-client";

interface ChatRecommendedProduct {
  asin?: string | null;
  name: string;
  badge?: string | null;
  highlight?: string | null;
  image_url?: string | null;
  affiliate_url: string;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
  live: boolean;
  region: AmazonRegion;
  review_slug?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor técnico en medición láser de MiLaser.top. Dime tu oficio o proyecto (arquitectura, pladur, alicatado, topografía o bricolaje), distancia máxima y presupuesto, y te recomiendo el medidor, nivel 360° o telémetro exacto en Amazon además de ayudarte con cálculos de m², Pitágoras o calibración.";

const INITIAL_SUGGESTIONS = [
  "¿Bosch GLM 50-27 CG o Leica DISTO D2 para levantar planos en obra?",
  "¿Qué nivel láser 360° verde elegir para pladur y alicatado: Huepar B03CG o Bosch GLL 3-80 CG?",
  "¿Cómo compruebo si mi nivel láser está descalibrado tras una caída?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("milaser-visitor");
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("milaser_visitor_id");
      if (!vid) {
        vid = `ml-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("milaser_visitor_id", vid);
      }
      setVisitorId(vid);
      const savedSess = localStorage.getItem("milaser_chat_session_id");
      if (savedSess) setSessionId(savedSess);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener(REGION_EVENT, onRegion);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const currentRegion = detectUserAmazonRegion();
      setRegion(currentRegion);

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) {
          setSessionId(data.session_id);
          try {
            localStorage.setItem("milaser_chat_session_id", data.session_id);
          } catch {
            // ignore
          }
        }
        const recs: ChatRecommendedProduct[] = Array.isArray(data.recommended_products)
          ? data.recommended_products
          : [];
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply, recommended_products: recs },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o usa nuestro Comparador Interactivo en MiLaser.top/comparador-laser/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, prueba nuestro Comparador Láser en MiLaser.top/comparador-laser/ para filtrar por alcance, precisión, autonomía y presupuesto.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-14 items-center gap-2.5 rounded-full bg-[#100d0c] px-5 text-sm font-black text-[#ece0d8] shadow-2xl ring-2 ring-[#c8101a] transition-transform duration-300 hover:scale-105 hover:bg-[#c8101a] hover:text-white"
          aria-label="Abrir asesor técnico de medición láser en línea"
        >
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#c8101a]" />
          <span>Asesor MiLaser IA</span>
        </button>
      ) : (
        <div className="flex h-[560px] w-[min(94vw,410px)] flex-col overflow-hidden rounded-[1.75rem] border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl">
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Asesor Técnico · MiLaser.top
              </p>
              <p className="text-[11px] text-[#ece0d8]/70">
                Medidores, niveles 360°, telémetros y obra ·{" "}
                {region === "ES" ? "Amazon España" : "Amazon USA/Latam"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white hover:bg-[#c8101a]"
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => {
              const liveStamp = m.recommended_products?.find(
                (p) => p.region === "ES" && p.live && p.price_display && p.fetched_at
              )?.fetched_at;
              const formattedStamp = formatFetchedAtEs(liveStamp);

              return (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-2.5 leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#c8101a] text-white"
                        : "border border-[#100d0c]/10 bg-white text-[#100d0c]"
                    }`}
                  >
                    {m.content}
                  </div>

                  {/* Visual Recommended Product Cards (Strict Hybrid Mode) */}
                  {m.role === "assistant" &&
                    Array.isArray(m.recommended_products) &&
                    m.recommended_products.length > 0 && (
                      <div className="mt-2 w-[92%] space-y-2">
                        {m.recommended_products.map((prod, pIdx) => {
                          const showLivePrice =
                            prod.region === "ES" &&
                            prod.live === true &&
                            Boolean(prod.price_display) &&
                            !prod.is_out_of_stock;
                          const storeLabel =
                            prod.region === "ES" ? "Amazon.es" : "Amazon.com";

                          return (
                            <div
                              key={`${prod.asin || prod.name}-${pIdx}`}
                              className="flex gap-3 rounded-2xl border border-[#100d0c]/12 bg-white p-3 shadow-xs transition-colors hover:border-[#c8101a]/50"
                            >
                              {prod.image_url && (
                                <a
                                  href={prod.affiliate_url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1"
                                >
                                  <img
                                    src={prod.image_url}
                                    alt={prod.name}
                                    loading="lazy"
                                    onError={(e) => {
                                      (e.currentTarget.parentElement as HTMLElement | null)?.classList.add(
                                        "hidden"
                                      );
                                    }}
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </a>
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {prod.badge && (
                                    <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#c8101a]">
                                      {prod.badge}
                                    </span>
                                  )}
                                  {showLivePrice && prod.in_stock && (
                                    <span className="font-mono text-[9px] font-bold text-emerald-700">
                                      ✓ En stock
                                    </span>
                                  )}
                                  {prod.region === "ES" && prod.is_out_of_stock && (
                                    <span className="rounded-full bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                                      Sin stock
                                    </span>
                                  )}
                                </div>

                                <p className="mt-1 line-clamp-2 text-xs font-black leading-snug text-[#100d0c]">
                                  {prod.name}
                                </p>

                                {prod.highlight && (
                                  <p className="mt-0.5 line-clamp-1 text-[11px] text-[#100d0c]/70">
                                    {prod.highlight}
                                  </p>
                                )}

                                {showLivePrice && (
                                  <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                                    <span className="text-sm font-black text-[#100d0c]">
                                      {prod.price_display}
                                    </span>
                                    {prod.list_price_display &&
                                      prod.list_price_display !== prod.price_display && (
                                        <span className="text-[10px] text-[#100d0c]/50 line-through">
                                          {prod.list_price_display}
                                        </span>
                                      )}
                                    {prod.savings_percentage && prod.savings_percentage > 0 && (
                                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                                        -{prod.savings_percentage}%
                                      </span>
                                    )}
                                  </div>
                                )}

                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <a
                                    href={prod.affiliate_url}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
                                  >
                                    <span>Ver en {storeLabel}</span>
                                    <span aria-hidden="true">→</span>
                                  </a>
                                  {prod.review_slug && (
                                    <a
                                      href={`/${prod.review_slug}/`}
                                      className="font-mono text-[10px] font-bold text-[#0a2a9c] underline hover:text-[#c8101a]"
                                    >
                                      Análisis
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {formattedStamp && (
                          <p className="px-1 text-[10px] leading-snug text-[#100d0c]/55">
                            Precios de Amazon.es comprobados el {formattedStamp} (sujetos a cambios).
                          </p>
                        )}
                      </div>
                    )}
                </div>
              );
            })}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white px-4 py-2 text-xs font-bold text-[#100d0c]/60">
                  Analizando alcance, precisión y modelos en Amazon...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#100d0c]/10 bg-[#f6eee9] px-3 py-2">
              {suggestions.slice(0, 2).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-left text-[11px] font-bold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Consulta modelo, alcance o calibración..."
              className="flex-1 rounded-full border border-[#100d0c]/15 bg-[#faf5f2] px-4 py-2 text-sm text-[#100d0c] placeholder:text-[#100d0c]/45 focus:border-[#c8101a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#c8101a] px-4 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-40"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
