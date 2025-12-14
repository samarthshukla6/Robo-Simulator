import { streamText } from "ai";
import { transformersJS } from "@built-in-ai/transformers-js";
import { MODEL_PRESETS, buildDomainSystemPrompt } from "@/lib/ai/models";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json();
  const { messages, modelId, systemPrompt } = body as {
    messages: Array<{
      role: "user" | "assistant" | "tool";
      content: string | Array<{ type: string; text?: string; image?: string }>;
    }>;
    modelId?: string;
    systemPrompt?: string;
  };

  const preset = MODEL_PRESETS.find((p) => p.id === modelId) ?? MODEL_PRESETS[0];

  if (preset.isVision) {
    const hasImage = (messages ?? []).some((m) =>
      Array.isArray(m.content) &&
      m.content.some((part: { type?: string; image?: string }) => part?.type === "image" && part?.image),
    );
    if (!hasImage) {
      return new Response("Image required for vision model.", { status: 400 });
    }
  }

  const model = transformersJS(preset.modelId, {
    isVisionModel: preset.isVision ?? false,
    device: "cpu", // stabilize server inference (avoid WebGPU shape issues)
  });

  const system = systemPrompt?.trim()?.length
    ? systemPrompt
    : buildDomainSystemPrompt(preset.domain, preset.isVision);

  const result = streamText({
    model,
    system,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    messages: messages as any,
  });

  // Stream plain text chunks back to the client
  return result.toTextStreamResponse();
}

