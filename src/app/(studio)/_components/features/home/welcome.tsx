"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LayoutGroup, motion } from "motion/react";
import { useProfile } from "@/hooks/useProfile";
import { useUser } from "@auth0/nextjs-auth0/client";
import { useSidebar } from "@/contexts/SidebarContext";
import { ModelSelector } from "@/studio/_components/common/model-selector";
import { StopIcon, LoadingIcon, SendIcon } from "@/studio/_components/common/icons";
import { TextRotate } from "@/components/ui/text-rotate";
import Floating, { FloatingElement } from "@/components/ui/parallax-floating";

const HERO_CARDS = [
  { url: "https://images.unsplash.com/photo-1727341554370-80e0fe9ad082?q=80&w=600&auto=format&fit=crop", title: "Creative", depth: 0.5, pos: "top-[15%] left-[2%] md:top-[25%] md:left-[5%]", imgClass: "w-16 h-12 sm:w-24 sm:h-16 md:w-28 md:h-20 lg:w-32 lg:h-24 -rotate-[3deg]", delay: 0.5 },
  { url: "https://images.unsplash.com/photo-1640680608781-2e4199dd1579?q=80&w=600&auto=format&fit=crop", title: "Neon", depth: 1, pos: "top-[0%] left-[8%] md:top-[6%] md:left-[11%]", imgClass: "w-40 h-28 sm:w-48 sm:h-36 md:w-56 md:h-44 lg:w-60 lg:h-48 -rotate-12", delay: 0.7 },
  { url: "https://images.unsplash.com/photo-1726083085160-feeb4e1e5b00?q=80&w=600&auto=format&fit=crop", title: "Crowd", depth: 4, pos: "top-[90%] left-[6%] md:top-[80%] md:left-[8%]", imgClass: "w-40 h-40 sm:w-48 sm:h-48 md:w-60 md:h-60 lg:w-64 lg:h-64 -rotate-[4deg]", delay: 0.9 },
  { url: "https://images.unsplash.com/photo-1562016600-ece13e8ba570?q=80&w=600&auto=format&fit=crop", title: "Water", depth: 2, pos: "top-[0%] left-[87%] md:top-[2%] md:left-[83%]", imgClass: "w-40 h-36 sm:w-48 sm:h-44 md:w-60 md:h-52 lg:w-64 lg:h-56 rotate-[6deg]", delay: 1.1 },
  { url: "https://images.unsplash.com/photo-1624344965199-ed40391d20f2?q=80&w=600&auto=format&fit=crop", title: "Sky", depth: 1, pos: "top-[78%] left-[83%] md:top-[68%] md:left-[83%]", imgClass: "w-44 h-44 sm:w-64 sm:h-64 md:w-72 md:h-72 lg:w-80 lg:h-80 rotate-[19deg]", delay: 1.3 },
];

const FEATURES = [
  { id: "chat", icon: "/chat.png", title: "Chat", subtitle: "Text conversations", description: "Natural AI conversations with real-time streaming responses.", highlights: ["Quick prompts", "Real-time"], color: "var(--accent)", gradient: "linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(34, 211, 238, 0.15))" },
  { id: "vision", icon: "/vision.png", title: "Vision", subtitle: "Image understanding", description: "Upload images and ask questions. AI analyzes visual content.", highlights: ["Image upload", "Visual analysis"], color: "var(--accent-2)", gradient: "linear-gradient(135deg, rgba(34, 211, 238, 0.2), rgba(124, 58, 237, 0.15))" },
  { id: "structured", icon: "/json.webp", title: "Structured JSON", subtitle: "Generate typed objects", description: "Turn prompts into structured JSON objects for plans and specs.", highlights: ["Type-safe", "Schema"], color: "#f59e0b", gradient: "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(124, 58, 237, 0.15))" },
  { id: "embeddings", icon: "/embed.webp", title: "Embeddings", subtitle: "Semantic search & vectors", description: "Convert text to vectors for semantic search and visualization.", highlights: ["Semantic search", "Vectors"], color: "#10b981", gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(34, 211, 238, 0.15))" },
] as const;

const VIDEO_SRC: Record<string, string> = {
  chat: "https://res.cloudinary.com/dieqeeczp/video/upload/v1770055176/chatting_zhv2xa.mp4",
  vision: "https://res.cloudinary.com/dieqeeczp/video/upload/v1770055008/vision_cxntw4.mp4",
  embeddings: "https://res.cloudinary.com/dieqeeczp/video/upload/v1770054239/embedvideo_osgzjr.mp4",
  structured: "https://res.cloudinary.com/dieqeeczp/video/upload/v1770053532/video1_yqkwwr.mp4",
};

const GRADIENT_STYLE = (varName: string) => ({
  background: `var(${varName})`,
  WebkitBackgroundClip: "text" as const,
  WebkitTextFillColor: "transparent" as const,
  backgroundClip: "text" as const,
  color: "transparent",
});

const FADE_IN = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2, ease: "easeOut" as const } };

interface WelcomeProps {
  onNavigateToSection?: (section: string) => void;
  input?: string;
  onInputChange?: (value: string) => void;
  onSend?: () => void;
  pending?: boolean;
  isFeatureDisabled?: boolean;
  modelId?: string;
  onModelChange?: (modelId: string) => void;
  activeSection?: string;
  onStop?: () => void;
}

export function Welcome({
  onNavigateToSection,
  input = "",
  onInputChange,
  onSend,
  pending = false,
  isFeatureDisabled = false,
  modelId,
  onModelChange,
  activeSection,
  onStop,
}: WelcomeProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const router = useRouter();
  const sidebar = useSidebar();
  const { profile, fetchProfile } = useProfile();
  const { user } = useUser();
  const isAuth = !!user;
  const firstName = profile?.name?.split(" ")[0] ?? user?.name?.split(" ")[0] ?? null;

  useEffect(() => {
    if (isAuth && !profile) fetchProfile();
  }, [isAuth, profile, fetchProfile]);

  const onEnterSend = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend?.();
    }
  };

  const goTo = (sectionId: string) => onNavigateToSection?.(sectionId === "chat" ? "home" : sectionId);

  const showInput = onInputChange && onSend;
  const placeholder = isFeatureDisabled ? "Please login to continue..." : (firstName ? "" : "How can I help you today?");
  const inputDisabled = pending || isFeatureDisabled;
  const sendDisabled = pending || !input.trim() || isFeatureDisabled;

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] pt-[4.2rem] pb-10 px-5 text-center w-full max-w-full box-border relative m-0 shrink-0 grow-0 top-0 overflow-hidden md:overflow-visible">
      <section className="absolute inset-0 top-0 left-0 right-0 min-h-[420px] md:min-h-[520px] pointer-events-none">
        <Floating sensitivity={-0.5} className="h-full w-full">
          {HERO_CARDS.map((card) => (
            <FloatingElement key={card.title} depth={card.depth} className={card.pos}>
              <motion.img
                src={card.url}
                alt={card.title}
                className={`object-cover rounded-xl shadow-2xl ${card.imgClass}`}
                {...FADE_IN}
                transition={{ ...FADE_IN.transition, delay: card.delay }}
              />
            </FloatingElement>
          ))}
        </Floating>
      </section>

      <div className="max-w-[800px] mx-auto mb-8 relative z-10 pointer-events-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 dark:border-violet-300/30 bg-gray-800/95 dark:bg-black/40 px-4 py-1.5 mb-6 shadow-sm">
          <svg className="h-3.5 w-3.5 text-amber-200 dark:text-violet-200 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          <span className="text-xs font-medium tracking-wide text-white">Introducing Solo Studio</span>
        </div>
        <motion.h1
          className="font-[family-name:var(--font-aspekta)] text-3xl sm:text-4xl md:text-[56px] font-bold tracking-[-2px] mb-4 leading-tight flex flex-wrap justify-center items-baseline gap-x-2 gap-y-1"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...FADE_IN.transition, delay: 0.3 }}
        >
          <span style={GRADIENT_STYLE("--welcome-title-gradient")}>Solo Studio</span>
          <span className="text-gray-600 dark:text-gray-400 font-normal text-2xl sm:text-3xl md:text-5xl">– make it </span>
          <LayoutGroup>
            <span className="inline-flex overflow-hidden">
              <TextRotate
                texts={["fancy", "powerful", "smart", "fast", "yours", "custom", "tuned", "ready"]}
                mainClassName="overflow-hidden text-violet-500 dark:text-violet-400 py-0 pb-1 md:pb-2 rounded-xl"
                staggerDuration={0.03}
                staggerFrom="last"
                rotationInterval={2800}
                transition={{ type: "spring", damping: 30, stiffness: 400 }}
              />
            </span>
          </LayoutGroup>
        </motion.h1>
        <motion.p
          className="text-lg font-medium tracking-[0.12em] leading-relaxed max-w-[640px] mx-auto"
          style={GRADIENT_STYLE("--welcome-subtitle-gradient")}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...FADE_IN.transition, delay: 0.5 }}
        >
          YOUR PHYSICAL AI PLAYGROUND AND TUNING PLATFORM
        </motion.p>
        <motion.div
          className="flex flex-wrap items-center justify-center gap-3 mt-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...FADE_IN.transition, delay: 0.6 }}
        >
          <motion.button
            type="button"
            onClick={() => router.push("/finetune")}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:from-violet-500 hover:to-violet-400 dark:from-violet-600 dark:to-violet-500 dark:hover:from-violet-500 dark:hover:to-violet-400 transition-all duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            Start Training
          </motion.button>
          <motion.button
            type="button"
            onClick={() => sidebar?.expandSidebar()}
            className="rounded-xl border-2 border-gray-300 dark:border-gray-500 bg-gray-900/80 dark:bg-black/50 px-6 py-3 text-sm font-semibold text-gray-100 dark:text-white hover:bg-gray-800/90 hover:border-violet-400/60 dark:hover:bg-white/10 dark:hover:border-violet-400/60 transition-all duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            Explore Playground
          </motion.button>
        </motion.div>
      </div>

      {showInput && (
        <div className="mt-6 w-full max-w-[800px] mx-auto px-5">
          <div className="relative rounded-2xl border border-gray-200/80 dark:border-gray-600/60 overflow-hidden transition-all focus-within:border-violet-500 focus-within:shadow-lg focus-within:shadow-violet-500/10 dark:focus-within:border-violet-400 dark:focus-within:shadow-violet-400/10 bg-gradient-to-br from-slate-50 via-white to-slate-50/80 shadow-lg shadow-gray-300/40 dark:from-gray-800 dark:via-gray-800/95 dark:to-gray-900 dark:shadow-black/40 backdrop-blur-sm">
            {!isFeatureDisabled && firstName && !input && (
              <label className="absolute top-[18px] left-6 pointer-events-none text-[15px] text-gray-500 dark:text-gray-400 z-[1] font-[family-name:var(--font-aspekta)]">
                <span className="bg-gradient-to-r from-violet-500 to-cyan-400 bg-clip-text text-transparent">Hello {firstName}</span>, How can I help you today?
              </label>
            )}
            <textarea
              className="w-full min-h-[60px] max-h-[300px] py-[18px] px-6 pt-5 border-none bg-transparent text-gray-900 dark:text-gray-100 text-[15px] resize-none relative z-[2] overflow-y-auto focus:outline-none font-[family-name:var(--font-aspekta)]"
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              placeholder={placeholder}
              disabled={inputDisabled}
              onKeyDown={onEnterSend}
              rows={1}
              autoFocus
            />
            <div className="flex items-center justify-between py-2 px-3">
              <div className="flex items-center gap-1.5">
                {modelId && onModelChange && activeSection && (
                  <ModelSelector modelId={modelId} onModelChange={onModelChange} activeSection={activeSection} disabled={inputDisabled} />
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {pending && onStop && (
                  <button type="button" className="w-8 h-8 rounded-lg border border-gray-200 dark:border-gray-600 bg-transparent text-gray-500 dark:text-gray-400 flex items-center justify-center flex-shrink-0 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={onStop} title="Stop generation">
                  <StopIcon size={16} />
                </button>
                )}
                <button type="button" className="w-8 h-8 rounded-lg border-none bg-violet-600 text-white flex items-center justify-center flex-shrink-0 hover:bg-cyan-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed" onClick={onSend} disabled={sendDisabled} title="Send message">
                  {pending ? <LoadingIcon size={18} /> : <SendIcon size={18} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-[1200px] mx-auto px-5 w-full mt-6">
        {FEATURES.map((feature) => {
          const isHovered = hoveredCard === feature.id;
          return (
            <div
              key={feature.id}
              className={`group relative rounded-2xl border border-gray-300 dark:border-gray-700 p-5 cursor-pointer transition-all duration-300 overflow-hidden flex flex-col gap-2.5 text-left bg-gradient-to-br from-white to-gray-50 dark:from-gray-800/90 dark:to-gray-900/90 shadow-md ${isHovered ? "-translate-y-1.5 scale-[1.02] shadow-xl" : ""}`}
              style={{
                borderColor: isHovered ? feature.color : undefined,
                boxShadow: isHovered ? `0 16px 40px ${feature.color}40, 0 0 0 1px ${feature.color}20` : undefined,
                background: isHovered ? feature.gradient : undefined,
              }}
              onMouseEnter={() => setHoveredCard(feature.id)}
              onMouseLeave={() => setHoveredCard(null)}
              onClick={() => goTo(feature.id)}
            >
              <video className="absolute inset-0 w-full h-full object-cover z-0 opacity-100" autoPlay loop muted playsInline preload="auto">
                <source src={VIDEO_SRC[feature.id] ?? VIDEO_SRC.structured} type="video/mp4" />
              </video>
              <div className="absolute inset-0 z-[1] rounded-2xl pointer-events-none" />
              <div className={`relative z-[2] w-12 h-12 flex items-center justify-center rounded-xl bg-white/90 dark:bg-gray-900/60 backdrop-blur-sm border border-gray-200/80 dark:border-white/10 p-1.5 shadow-lg drop-shadow-md transition-transform duration-300 ${isHovered ? "scale-110 rotate-6" : ""}`}>
                <Image src={feature.icon} alt={feature.title} width={40} height={40} className="object-contain" />
              </div>
              <div className="relative z-[2] flex flex-col gap-2 flex-1 p-2 rounded-lg bg-white/90 dark:bg-gray-900/65 backdrop-blur-sm border border-gray-200/80 dark:border-white/10 shadow-md">
                <div className="flex flex-col gap-1">
                  <h4 className="text-xl font-bold m-0 text-gray-900 dark:text-gray-100 tracking-tight">{feature.title}</h4>
                  <span className="text-xs text-gray-600 dark:text-gray-400 uppercase tracking-wider font-semibold">{feature.subtitle}</span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed m-0 flex-1 font-normal">{feature.description}</p>
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {feature.highlights.map((h, i) => (
                    <span key={i} className="inline-block py-0.5 px-2 rounded-lg text-[11px] font-semibold bg-gray-200/90 dark:bg-gray-700/80 border border-violet-300/40 dark:border-violet-500/30 text-gray-700 dark:text-gray-400 tracking-wide transition-colors" style={{ borderColor: isHovered ? `${feature.color}60` : undefined }}>
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
