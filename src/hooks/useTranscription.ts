/**
 * Hook for managing transcription state and operations
 */

import { useRef, useState } from "react";
import { arrayBufferToBase64 } from "@/lib/utils/audio";

interface UseTranscriptionProps {
  isFeatureDisabled: boolean;
  incrementQueryCount: () => void;
}

export function useTranscription({ isFeatureDisabled, incrementQueryCount }: UseTranscriptionProps) {
  const [transcript, setTranscript] = useState<string>("");
  const [transcriptError, setTranscriptError] = useState<string>("");
  const [transcriptStatus, setTranscriptStatus] = useState<string>("");
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function sendTranscriptionBase64(base64: string) {
    if (isFeatureDisabled) {
      setTranscriptError("You&apos;ve reached the limit of 3 queries. Please login to continue using all features.");
      setTranscriptStatus("");
      return;
    }
    
    incrementQueryCount();
    
    setTranscriptError("");
    setTranscriptStatus("Processing...");
    const res = await fetch("/api/transcribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audioBase64: base64 }),
    });

    if (!res.ok) {
      const text = await res.text();
      setTranscriptStatus("");
      setTranscriptError(text || "Transcription failed");
      return;
    }

    const json = await res.json();
    setTranscriptStatus("");
    setTranscript(json.text ?? "No transcript");
  }

  async function runTranscription(file: File | null) {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const base64 = arrayBufferToBase64(buffer);
    await sendTranscriptionBase64(base64);
  }

  async function startRecording() {
    if (recording) return;
    setTranscriptError("");
    setTranscriptStatus("Listening...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const buffer = await blob.arrayBuffer();
        const base64 = arrayBufferToBase64(buffer);
        await sendTranscriptionBase64(base64);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch (error) {
      setTranscriptStatus("");
      setTranscriptError((error as Error).message || "Microphone permission denied");
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (!recorder) return;
    recorder.stop();
    setRecording(false);
  }

  return {
    transcript,
    transcriptError,
    transcriptStatus,
    recording,
    startRecording,
    stopRecording,
    runTranscription,
  };
}

