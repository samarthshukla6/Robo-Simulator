import { embedMany } from "ai";
import { MODEL_PRESETS } from "@/lib/ai/models";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { texts } = body as { texts: string[] };

    // Validate input
    if (!texts || !Array.isArray(texts)) {
      return new Response(
        JSON.stringify({ error: "Invalid request: 'texts' must be an array" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    if (texts.length === 0) {
      return new Response(
        JSON.stringify({ error: "Invalid request: 'texts' array cannot be empty" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Dynamic import to prevent bundling large transformers.js package
    // This loads the package at runtime instead of bundling it, reducing serverless function size
    const { transformersJS } = await import("@built-in-ai/transformers-js");
    const preset = MODEL_PRESETS.find((p) => p.kind === "embedding");
    
    if (!preset) {
      return new Response(
        JSON.stringify({ error: "Embedding model preset not found" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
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
      return new Response(
        JSON.stringify({ error: "Failed to generate embeddings" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ embeddings }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Unknown error occurred" 
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

