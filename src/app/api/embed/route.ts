import { embedMany } from "ai";
import { MODEL_PRESETS } from "@/lib/ai/models";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json();
  const { texts } = body as { texts: string[] };

  // Dynamic import to prevent bundling large transformers.js package
  // This loads the package at runtime instead of bundling it, reducing serverless function size
  const { transformersJS } = await import("@built-in-ai/transformers-js");
  const preset = MODEL_PRESETS.find((p) => p.kind === "embedding")!;
  const model = transformersJS.textEmbedding(preset.modelId, {
    device: "auto",
  });

  const { embeddings } = await embedMany({
    model,
    values: texts ?? [],
  });

  return Response.json({ embeddings });
}

