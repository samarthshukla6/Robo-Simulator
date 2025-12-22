// DEPRECATED: This route is no longer used. Structured JSON generation
// now runs client-side using WebLLM for better performance and compatibility.
// Keeping this file for reference but it will not be called.

import { generateObject } from "ai";
import { z } from "zod";
import { transformersJS } from "@built-in-ai/transformers-js";
import { MODEL_PRESETS, buildDomainSystemPrompt } from "@/lib/ai/models";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json();
  const { prompt, modelId, systemPrompt } = body as {
    prompt: string;
    modelId?: string;
    systemPrompt?: string;
  };

  const preset =
    MODEL_PRESETS.find((p) => p.id === modelId && p.kind === "webllm") ??
    MODEL_PRESETS.find((p) => p.kind === "webllm")!;

  const model = transformersJS(preset.modelId);
  const system = systemPrompt?.trim()?.length
    ? systemPrompt
    : buildDomainSystemPrompt(preset.domain, false);

  const result = await generateObject({
    model,
    system,
    prompt: prompt || "Generate a concise plan with 3 steps.",
    schema: z.object({
      title: z.string(),
      summary: z.string(),
      steps: z.array(
        z.object({
          name: z.string(),
          detail: z.string(),
        }),
      ),
    }),
  });

  return Response.json(result.object);
}

