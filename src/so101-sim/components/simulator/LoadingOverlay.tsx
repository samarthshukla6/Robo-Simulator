import { Loader2 } from "lucide-react";

interface LoadingOverlayProps {
  message?: string;
}

export function LoadingOverlay({
  message = "Loading…",
}: LoadingOverlayProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[var(--color-background)]">
      <Loader2 className="h-10 w-10 animate-spin text-[var(--color-primary)]" />
      <p className="text-sm text-[var(--color-muted-foreground)]">{message}</p>
    </div>
  );
}
