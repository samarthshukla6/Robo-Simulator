import { embedMany } from "ai";
import { MODEL_PRESETS } from "@/lib/ai/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function POST(req: Request) {
  const body = await req.json();
  const { texts } = body as { texts: string[] };

  // Validate input
  if (!texts || !Array.isArray(texts)) {
    return Response.json(
      { error: "Invalid request: 'texts' must be an array" },
      { status: 400 }
    );
  }

  if (texts.length === 0) {
    return Response.json(
      { error: "Invalid request: 'texts' array cannot be empty" },
      { status: 400 }
    );
  }

  // Dynamic import to prevent bundling large transformers.js package
  // This loads the package at runtime instead of bundling it, reducing serverless function size
  const { transformersJS } = await import("@built-in-ai/transformers-js");
  const preset = MODEL_PRESETS.find((p) => p.kind === "embedding");
  
  if (!preset) {
    return Response.json(
      { error: "Embedding model preset not found" },
      { status: 500 }
    );
  }

  const model = transformersJS.textEmbedding(preset.modelId, {
    device: "auto",
  });

  const { embeddings } = await embedMany({
    model,
    values: texts,
  });

  if (!embeddings || embeddings.length === 0) {
    return Response.json(
      { error: "Failed to generate embeddings" },
      { status: 500 }
    );
  }

  return Response.json({ embeddings });
}

