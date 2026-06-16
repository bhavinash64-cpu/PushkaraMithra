"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Car, Cross, Landmark, ShieldCheck, Sparkles } from "lucide-react";
import { PushkaraEmblem } from "@/components/ui/PushkaraEmblem";
import { VoiceButton } from "./VoiceButton";
import { LOCATIONS } from "@/data/locations";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import type {
  ChatMessage,
  LanguageCode,
  LocationCategory,
  MapAssistantCommand,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  language: LanguageCode;
  onMapCommand?: (command: Omit<MapAssistantCommand, "id">) => void;
}

const SR_LANG: Record<LanguageCode, string> = {
  en: "en-IN",
  te: "te-IN",
  hi: "hi-IN",
};

const QUICK_ACTIONS: Array<{
  label: string;
  prompt: string;
  icon: typeof Landmark;
  category?: LocationCategory;
}> = [
  { label: "Ghats", prompt: "Where is the nearest ghat?", icon: Landmark, category: "ghat" },
  { label: "Parking", prompt: "Where can I park?", icon: Car, category: "parking" },
  { label: "Medical", prompt: "Medical camps nearby", icon: Cross, category: "medical" },
  { label: "Police", prompt: "Police & lost-and-found help", icon: ShieldCheck, category: "police" },
];

const WELCOME: Record<LanguageCode, string> = {
  en: "Namaskaram 🙏 Ask me about ghats, parking, routes, medical or police help — in English or Telugu.",
  te: "నమస్కారం 🙏 ఘాట్లు, పార్కింగ్, మార్గాలు, వైద్య లేదా పోలీసు సహాయం గురించి అడగండి — తెలుగులో లేదా ఇంగ్లీష్‌లో.",
  hi: "Namaskaram 🙏 Ask me about ghats, parking, routes, medical or police help — in English or Telugu.",
};

function buildResponse(question: string, category?: LocationCategory) {
  const normalized = question.toLowerCase();
  const inferred =
    category ??
    (normalized.includes("park")
      ? "parking"
      : normalized.includes("medical") || normalized.includes("doctor")
        ? "medical"
        : normalized.includes("police") ||
            normalized.includes("lost") ||
            normalized.includes("emergency")
          ? "police"
          : normalized.includes("route") ||
              normalized.includes("traffic") ||
              normalized.includes("diversion")
            ? "transport"
            : normalized.includes("toilet")
              ? "toilet"
              : "ghat");

  const matches = LOCATIONS.filter((location) => location.category === inferred);
  const primary = matches[0];

  if (!primary) {
    return {
      category: inferred,
      locationId: undefined,
      text: "I am ready to assist. Please share your location or select a map layer so I can guide you accurately.",
    };
  }

  const lead: Record<LocationCategory, string> = {
    ghat: "I have highlighted the ghat layer on the map. For a calm first option, proceed to",
    parking: "I have highlighted parking locations. The nearest recommended option is",
    medical: "I have highlighted medical support points. Please proceed to",
    police: "I have highlighted police assistance points. For official support, contact",
    toilet: "I have highlighted public amenities. The nearest visible facility is",
    transport: "I have highlighted transport and diversion support. Start with",
  };

  return {
    category: inferred,
    locationId: primary.id,
    text: `${lead[inferred]} ${primary.name}. ${primary.detail ?? "Follow the highlighted map marker and official ground instructions."}`,
  };
}

function ThinkingState() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      className="mr-auto flex max-w-[88%] items-center gap-2 rounded-[1.2rem] border border-ink/[0.08] bg-white px-3.5 py-2.5 shadow-float"
    >
      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
        Thinking
      </span>
      <div className="flex items-end gap-1">
        {[0, 1, 2].map((bar) => (
          <motion.span
            key={bar}
            animate={reduce ? { opacity: 1 } : { opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.0,
              repeat: reduce ? 0 : Infinity,
              delay: bar * 0.14,
              ease: "easeInOut",
            }}
            className="h-1.5 w-1.5 rounded-full bg-brand"
          />
        ))}
      </div>
    </motion.div>
  );
}

export function ChatPanel({ language, onMapCommand }: Props) {
  const reduce = useReducedMotion();
  const [value, setValue] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: WELCOME[language],
    },
  ]);
  const [thinking, setThinking] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const { listening, transcript, supported, start, stop, setTranscript } =
    useSpeechRecognition(SR_LANG[language]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((current) =>
      current[0]?.id === "welcome"
        ? [{ ...current[0], text: WELCOME[language] }, ...current.slice(1)]
        : current,
    );
  }, [language]);

  useEffect(() => {
    if (transcript) setValue(transcript);
  }, [transcript]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, thinking]);

  const submit = (prompt = value, category?: LocationCategory) => {
    const question = prompt.trim();
    if (!question || thinking) return;

    const response = buildResponse(question, category);
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: question,
    };
    const assistantId = `assistant-${Date.now()}`;

    setMessages((current) => [...current, userMessage]);
    setValue("");
    setTranscript("");
    setThinking(true);

    onMapCommand?.({
      category: response.category,
      locationId: response.locationId,
      label: question,
    });

    window.setTimeout(() => {
      setThinking(false);
      setStreamingId(assistantId);
      setMessages((current) => [
        ...current,
        { id: assistantId, role: "assistant", text: "" },
      ]);

      let cursor = 0;
      const stream = window.setInterval(() => {
        cursor += 2;
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId
              ? { ...message, text: response.text.slice(0, cursor) }
              : message,
          ),
        );
        if (cursor >= response.text.length) {
          window.clearInterval(stream);
          setStreamingId(null);
        }
      }, 18);
    }, 650);
  };

  return (
    <section
      className="pointer-events-auto relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-[1.6rem] border border-ink/[0.06] bg-white shadow-float"
      aria-label="Pushkara Mithra AI Assistant"
    >
      {/* ── Compact header ── */}
      <header className="flex items-center gap-3 border-b border-ink/[0.05] px-5 py-3.5 pr-12">
        <div className="relative shrink-0">
          <span
            className="grid h-9 w-9 place-items-center rounded-full"
            style={{
              background:
                "radial-gradient(120% 120% at 30% 25%, #2a4a86, #16244a 55%, #0b1430)",
            }}
          >
            <PushkaraEmblem className="h-5 w-5" />
          </span>
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-bold leading-tight text-ink">
            Pushkara Mithra
          </h2>
          <p className="text-[11px] font-medium text-ink-muted">
            AI Police Assistant · official guidance
          </p>
        </div>
      </header>

      {/* ── Messages ── */}
      <div
        ref={scrollRef}
        className="no-scrollbar relative min-h-0 flex-1 space-y-3.5 overflow-y-auto px-5 py-5"
      >
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              layout
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
              className={cn(
                "flex",
                message.role === "user" ? "justify-end" : "justify-start",
              )}
            >
              <div
                className={cn(
                  "max-w-[86%] rounded-[1.3rem] px-4 py-3 text-[13.5px] leading-relaxed",
                  message.role === "user"
                    ? "bg-gradient-to-br from-brand to-brand-deep text-white"
                    : "border border-ink/[0.07] bg-white text-ink",
                )}
              >
                {message.role === "assistant" && (
                  <div className="mb-1.5 flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-ink-muted">
                    <Sparkles className="h-2.5 w-2.5 text-gold" />
                    Pushkara Mithra
                  </div>
                )}
                <p>{message.text}</p>
              </div>
            </motion.div>
          ))}
          {thinking && <ThinkingState />}
        </AnimatePresence>

        {/* ── Quick actions (only on welcome) ── */}
        {messages.length <= 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap gap-2 pt-2"
          >
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <motion.button
                  key={action.label}
                  type="button"
                  whileHover={reduce ? undefined : { y: -1, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  onClick={() => submit(action.prompt, action.category)}
                  className="flex items-center gap-1.5 rounded-full border border-ink/[0.09] bg-white px-3.5 py-2 text-[12px] font-semibold text-ink-soft transition-colors hover:bg-ink/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                >
                  <Icon className="h-3 w-3 text-brand" />
                  {action.label}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* ── Input ── */}
      <div className="px-5 pb-5 pt-2">
        <div className="flex items-end gap-2 rounded-[1.5rem] border border-ink/[0.09] bg-white p-2 transition-shadow focus-within:ring-2 focus-within:ring-brand/30">
          <VoiceButton
            listening={listening}
            onClick={() => {
              if (!supported) return;
              listening ? stop() : start();
            }}
          />
          <textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit();
              }
            }}
            rows={1}
            placeholder={listening ? "Listening..." : "Ask about ghats, parking, routes…"}
            aria-label="Ask Pushkara Mithra"
            className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-1 py-2 text-[14px] font-medium text-ink outline-none placeholder:text-ink-muted"
          />
          <motion.button
            type="button"
            onClick={() => submit()}
            whileHover={reduce ? undefined : { y: -1, scale: 1.03 }}
            whileTap={{ scale: 0.92 }}
            disabled={!value.trim() || Boolean(streamingId)}
            aria-label="Send message"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-white shadow-[0_8px_20px_rgba(10,132,255,0.3)] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-40"
          >
            <ArrowUp className="h-4 w-4" strokeWidth={2.6} />
          </motion.button>
        </div>
      </div>
    </section>
  );
}
