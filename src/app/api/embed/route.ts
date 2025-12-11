import { embedMany } from "ai";
import { transformersJS } from "@built-in-ai/transformers-js";
import { MODEL_PRESETS } from "@/lib/ai/models";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json();
  const { texts } = body as { texts: string[] };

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

