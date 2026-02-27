"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useProfile } from "@/hooks/useProfile";
import { useAuth0 } from "@/lib/auth0/auth0-context";
import { SectionToggle } from "../section-toggle";
import { ModelSelector } from "../model-selector";
import { StopIcon, LoadingIcon, SendIcon } from "../icons";

const welcomeCls =
  "flex flex-col items-center justify-center min-h-[calc(100vh-200px)] pt-15 pb-15 px-5 text-center w-full max-w-full box-border relative m-0 shrink-0 grow-0 top-0 max-md:py-10 max-md:px-4 max-md:min-h-[calc(100vh-160px)] max-[480px]:py-8 max-[480px]:px-3";
const welcomeContentCls = "max-w-[800px] mx-auto mb-16 max-md:mb-12";
const welcomeTitleCls =
  "font-aspekta text-56 font-bold tracking-[-2px] mb-5 bg-gradient-to-br from-accent to-accent-2 bg-clip-text text-transparent leading-tight max-md:text-32 max-md:tracking-[-1px] max-md:mb-4 max-md:leading-normal max-[480px]:text-28 max-[480px]:mb-3";
const welcomeSubtitleCls =
  "text-18 font-medium tracking-[0.12em] leading-relaxed max-w-[640px] mx-auto bg-gradient-to-br from-text-primary from-0% via-text-secondary via-45% to-accent-2 to-100% bg-clip-text text-transparent max-md:text-16 max-md:leading-normal max-md:px-2 max-[480px]:text-14";
const heroFeaturesGridCls =
  "grid grid-cols-4 gap-5 max-w-[1200px] mx-auto px-5 w-full max-md:grid-cols-2 max-md:gap-4 max-md:px-3 max-md:hidden max-[480px]:hidden";
const heroFeatureCardBaseCls =
  "group relative rounded-[20px] border-[1.5px] border-border p-5 bg-[linear-gradient(135deg,var(--panel-strong),var(--panel))] cursor-pointer transition-all duration-[0.4s] ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden flex flex-col gap-2.5 text-left shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 hover:scale-[1.02] hover:border-[var(--feature-color,var(--accent))] hover:shadow-[0_16px_40px_rgba(124,58,237,0.25),0_0_0_1px_rgba(124,58,237,0.1)] [&[data-feature-color*=\"accent-2\"]]:hover:border-accent-2 [&[data-feature-color*=\"accent-2\"]]:hover:shadow-[0_16px_40px_rgba(34,211,238,0.25),0_0_0_1px_rgba(34,211,238,0.1)] [&[data-feature-color=\"#f59e0b\"]]:hover:border-feature-amber [&[data-feature-color=\"#f59e0b\"]]:hover:shadow-[0_16px_40px_rgba(245,158,11,0.25),0_0_0_1px_rgba(245,158,11,0.1)] [&[data-feature-color=\"#10b981\"]]:hover:border-feature-emerald [&[data-feature-color=\"#10b981\"]]:hover:shadow-[0_16px_40px_rgba(16,185,129,0.25),0_0_0_1px_rgba(16,185,129,0.1)] max-md:p-5";
const heroFeatureCardHoveredCls =
  "-translate-y-1.5 scale-[1.02] border-[var(--feature-color,var(--accent))] shadow-[0_16px_40px_rgba(124,58,237,0.25),0_0_0_1px_rgba(124,58,237,0.1)] [&[data-feature-color*=\"accent-2\"]]:border-accent-2 [&[data-feature-color=\"#f59e0b\"]]:border-feature-amber [&[data-feature-color=\"#10b981\"]]:border-feature-emerald";
const heroFeatureVideoCls =
  "absolute top-0 left-0 w-full h-full object-cover z-0 opacity-100 transition-opacity duration-[0.4s] ease group-hover:opacity-100";
const heroFeatureOverlayCls =
  "absolute top-0 left-0 w-full h-full bg-transparent z-[1] rounded-[20px] pointer-events-none";
const heroFeatureIconCls =
  "text-40 leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.3)] transition-transform duration-[0.4s] ease-[cubic-bezier(0.4,0,0.2,1)] mb-0.5 relative z-[2] w-12 h-12 flex items-center justify-center rounded-[10px] bg-[rgba(16,24,40,0.6)] backdrop-blur-[8px] border border-white/10 p-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.3)] group-hover:scale-110 group-hover:rotate-[8deg] [.theme-light_&]:bg-[rgba(246,248,255,0.6)] [.theme-light_&]:border-[rgba(15,23,42,0.08)] [.theme-light_&]:shadow-[0_2px_8px_rgba(15,23,42,0.1)] max-md:text-36";
const heroFeatureContentCls =
  "flex flex-col gap-2 flex-1 relative z-[2] p-2 rounded-8 bg-[rgba(16,24,40,0.65)] backdrop-blur-[8px] border border-white/10 shadow-[0_2px_6px_rgba(0,0,0,0.2)] [.theme-light_&]:bg-[rgba(246,248,255,0.65)] [.theme-light_&]:border-[rgba(15,23,42,0.08)] [.theme-light_&]:shadow-[0_2px_6px_rgba(15,23,42,0.12)]";
const heroFeatureHeaderCls = "flex flex-col gap-1";
const heroFeatureTitleCls =
  "text-20 font-bold m-0 text-text-primary tracking-[-0.3px] inline-block w-fit [.theme-light_&]:text-[rgba(15,23,42,1)] max-md:text-18";
const heroFeatureSubtitleCls =
  "text-12 text-text-secondary uppercase tracking-[0.8px] font-semibold inline-block w-fit [.theme-light_&]:text-[rgba(66,83,107,0.95)] max-md:text-11";
const heroFeatureDescriptionCls =
  "text-text-secondary leading-normal text-13 m-0 flex-1 font-normal [.theme-light_&]:text-[rgba(15,23,42,0.9)] max-md:text-12";
const heroFeatureHighlightsCls = "flex flex-wrap gap-1 mt-0.5";
const heroFeatureBadgeCls =
  "inline-block py-0.5 px-2 rounded-8 text-11 font-semibold bg-panel-strong border border-accent/30 text-text-secondary transition-all duration-300 ease tracking-[0.2px] group-hover:border-[var(--feature-color,var(--accent))] group-hover:text-text-primary group-hover:bg-panel group-hover:-translate-y-px [.theme-light_&]:bg-transparent [.theme-light_&]:text-[rgba(15,23,42,0.9)] [.theme-light_&]:border-[rgba(107,33,168,0.2)] [.theme-light_&]:group-hover:text-[rgba(15,23,42,1)] [&[data-feature-color*=\"accent-2\"]]:border-accent-2/40 [&[data-feature-color=\"#f59e0b\"]]:border-feature-amber/40 [&[data-feature-color=\"#10b981\"]]:border-feature-emerald/40 [.theme-light_&][&[data-feature-color*=\"accent-2\"]]:border-[rgba(8,145,178,0.25)] [.theme-light_&][&[data-feature-color=\"#f59e0b\"]]:border-[rgba(217,119,6,0.25)] [.theme-light_&][&[data-feature-color=\"#10b981\"]]:border-[rgba(5,150,105,0.25)] max-md:text-10 max-md:py-0.5 max-md:px-2";
const heroChatInputContainerCls = "mt-[86px] w-full max-w-[1200px] px-5 max-md:mt-8 max-md:px-3";

const chatInputWrapperCls = "max-w-[1200px] mx-auto w-full";
const chatInputInnerCls =
  "font-aspekta relative rounded-16 border border-border bg-panel shadow-[0_2px_12px_rgba(0,0,0,0.1)] overflow-hidden transition-all duration-200 ease p-0 focus-within:shadow-[0_2px_12px_rgba(0,0,0,0.15)] focus-within:border-accent";
const chatInputGreetingCls =
  "font-aspekta absolute top-[18px] left-6 pointer-events-none text-15 text-text-secondary z-[1] transition-opacity duration-200 ease";
const chatInputGreetingHighlightCls =
  "bg-gradient-to-br from-accent to-accent-2 bg-clip-text text-transparent";
const chatInputCls =
  "font-aspekta w-full min-h-[60px] max-h-[300px] pt-[18px] px-6 pb-2 border-0 bg-transparent text-text-primary text-15 resize-none relative z-[2] overflow-y-auto transition-all duration-200 ease focus:outline-none";
const chatInputBottomBarCls =
  "flex items-center justify-between py-2 px-3 border-t border-border bg-transparent max-md:flex-wrap max-md:gap-2";
const chatInputLeftActionsCls = "flex items-center gap-1.5 max-md:w-full max-md:justify-between";
const chatInputRightActionsCls = "flex items-center gap-1.5 max-md:w-full max-md:justify-between";
const chatSendButtonCls =
  "w-8 h-8 rounded-8 border-0 bg-accent text-white flex items-center justify-center cursor-pointer transition-all duration-200 ease shrink-0 hover:enabled:bg-accent-2 hover:enabled:scale-105 disabled:opacity-50 disabled:cursor-not-allowed";
const chatStopButtonCls =
  "w-8 h-8 rounded-8 border border-border bg-transparent text-text-secondary flex items-center justify-center cursor-pointer transition-all duration-200 ease shrink-0 hover:bg-panel-strong hover:text-text-primary";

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
  const { profile, fetchProfile } = useProfile();
  const { user, isAuthenticated } = useAuth0();

  // Fetch profile when authenticated
  useEffect(() => {
    if (isAuthenticated && !profile) {
      fetchProfile();
    }
  }, [isAuthenticated, profile, fetchProfile]);

  // Extract first name
  const getFirstName = () => {
    if (profile?.name) {
      return profile.name.split(' ')[0];
    }
    if (user?.name) {
      return user.name.split(' ')[0];
    }
    return null;
  };

  const firstName = getFirstName();
  // const personalizedPlaceholder = firstName 
  //   ? `Hello ${firstName}, How can I HELP YOU TODAY?`
  //   : "How can I help you today?";

  const handleEnterSend = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (onSend) {
        onSend();
      }
    }
  };

  const features = [
    {
      id: "chat",
      icon: "/chat.png",
      title: "Chat",
      subtitle: "Text conversations",
      description: "Natural AI conversations with real-time streaming responses.",
      highlights: ["Quick prompts", "Real-time"],
      color: "var(--accent)",
      gradient: "linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(34, 211, 238, 0.15))",
    },
    {
      id: "vision",
      icon: "/vision.png",
      title: "Vision",
      subtitle: "Image understanding",
      description: "Upload images and ask questions. AI analyzes visual content.",
      highlights: ["Image upload", "Visual analysis"],
      color: "var(--accent-2)",
      gradient: "linear-gradient(135deg, rgba(34, 211, 238, 0.2), rgba(124, 58, 237, 0.15))",
    },
    {
      id: "structured",
      icon: "/json.webp",
      title: "Structured JSON",
      subtitle: "Generate typed objects",
      description: "Turn prompts into structured JSON objects for plans and specs.",
      highlights: ["Type-safe", "Schema"],
      color: "#f59e0b",
      gradient: "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(124, 58, 237, 0.15))",
    },
    {
      id: "embeddings",
      icon: "/embed.webp",
      title: "Embeddings",
      subtitle: "Semantic search & vectors",
      description: "Convert text to vectors for semantic search and visualization.",
      highlights: ["Semantic search", "Vectors"],
      color: "#10b981",
      gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(34, 211, 238, 0.15))",
    },
  ];

  const handleCardClick = (sectionId: string) => {
    if (onNavigateToSection) {
      onNavigateToSection(sectionId === "chat" ? "home" : sectionId);
    }
  };

  return (
    <div className={welcomeCls}>
      <div className={welcomeContentCls}>
        <h1 className={welcomeTitleCls}>Solo Studio</h1>
        <p className={welcomeSubtitleCls}>
        YOUR PHYSICAL AI PLAYGROUND AND TUNING PLATFORM
        </p>
      </div>
      
      <div className={heroFeaturesGridCls}>
        {features.map((feature) => (
          <div
            key={feature.id}
            className={`${heroFeatureCardBaseCls} ${hoveredCard === feature.id ? heroFeatureCardHoveredCls : ""} heroFeatureCard`}
            onMouseEnter={() => setHoveredCard(feature.id)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => handleCardClick(feature.id)}
            data-feature-color={feature.color}
            style={{
              '--feature-color': feature.color,
              '--feature-gradient': feature.gradient,
            } as React.CSSProperties & { '--feature-color': string; '--feature-gradient': string }}
          >
            <video
              className={heroFeatureVideoCls}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
            >
              <source 
                src={
                  feature.id === "chat"
                    ? "https://res.cloudinary.com/dieqeeczp/video/upload/v1770055176/chatting_zhv2xa.mp4"
                    : feature.id === "vision"
                    ? "https://res.cloudinary.com/dieqeeczp/video/upload/v1770055008/vision_cxntw4.mp4"
                    : feature.id === "embeddings"
                    ? "https://res.cloudinary.com/dieqeeczp/video/upload/v1770054239/embedvideo_osgzjr.mp4"
                    : "https://res.cloudinary.com/dieqeeczp/video/upload/v1770053532/video1_yqkwwr.mp4"
                } 
                type="video/mp4" 
              />
            </video>
            <div className={heroFeatureOverlayCls} />
            <div className={heroFeatureIconCls}>
              <Image 
                src={feature.icon} 
                alt={feature.title}
                width={40}
                height={40}
                style={{ objectFit: "contain" }}
              />
            </div>
            <div className={heroFeatureContentCls}>
              <div className={heroFeatureHeaderCls}>
                <h4 className={heroFeatureTitleCls}>{feature.title}</h4>
                <span className={heroFeatureSubtitleCls}>{feature.subtitle}</span>
              </div>
              <p className={heroFeatureDescriptionCls}>{feature.description}</p>
              <div className={heroFeatureHighlightsCls}>
                {feature.highlights.map((highlight, idx) => (
                  <span key={idx} className={heroFeatureBadgeCls}>
                    {highlight}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {onInputChange && onSend && (
        <div className={heroChatInputContainerCls}>
          <div className={chatInputWrapperCls}>
            <div className={chatInputInnerCls}>
              {!isFeatureDisabled && firstName && !input && (
                <label className={chatInputGreetingCls}>
                  <span className={chatInputGreetingHighlightCls}>Hello {firstName}</span>, How can I help you today?
                </label>
              )}
              <textarea
                className={chatInputCls}
                value={input}
                onChange={(e) => onInputChange(e.target.value)}
                placeholder={isFeatureDisabled ? "Please login to continue..." : (!firstName ? "How can I help you today?" : "")}
                disabled={pending || isFeatureDisabled}
                onKeyDown={handleEnterSend}
                rows={1}
              />
              <div className={chatInputBottomBarCls}>
                <div className={chatInputLeftActionsCls}>
                  {onNavigateToSection && activeSection && (
                    <SectionToggle activeSection={activeSection} onSectionChange={onNavigateToSection} />
                  )}
                </div>
                <div className={chatInputRightActionsCls}>
                  {modelId && onModelChange && activeSection && (
                    <ModelSelector
                      modelId={modelId}
                      onModelChange={onModelChange}
                      activeSection={activeSection}
                      disabled={pending || isFeatureDisabled}
                    />
                  )}
                  {pending && onStop && (
                    <button
                      type="button"
                      className={chatStopButtonCls}
                      onClick={onStop}
                      title="Stop generation"
                    >
                      <StopIcon size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    className={chatSendButtonCls}
                    onClick={onSend}
                    disabled={pending || !input.trim() || isFeatureDisabled}
                    title="Send message"
                  >
                    {pending ? (
                      <LoadingIcon size={18} />
                    ) : (
                      <SendIcon size={18} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

