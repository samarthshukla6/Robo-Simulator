import { experimental_transcribe as transcribe } from "ai";
import { transformersJS } from "@built-in-ai/transformers-js";
import { MODEL_PRESETS } from "@/lib/ai/models";

export const runtime = "nodejs";

function base64ToUint8Array(base64: string) {
  const binaryString = Buffer.from(base64, "base64").toString("binary");
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function POST(req: Request) {
  const body = await req.json();
  const { audioBase64 } = body as { audioBase64: string };

  const preset = MODEL_PRESETS.find((p) => p.kind === "transcription")!;
  const model = transformersJS.transcription(preset.modelId, {
    device: "auto",
  });

  const transcript = await transcribe({
    model,
    audio: base64ToUint8Array(audioBase64),
  });

  return Response.json(transcript);
}

