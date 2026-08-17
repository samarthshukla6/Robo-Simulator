import { Cpu, Github } from "lucide-react";
import { Button } from "@so101/components/ui/button";

export function Header() {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface-1)] px-4">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <Cpu className="h-5 w-5 text-[var(--color-primary)]" />
        <span className="font-semibold tracking-tight text-[var(--color-foreground)]">
          Sim Studio
        </span>
        <span className="hidden rounded-full bg-[var(--color-surface-3)] px-2 py-0.5 text-xs text-[var(--color-muted-foreground)] sm:inline">
          MuJoCo WASM
        </span>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <a
          href="https://github.com/google-deepmind/mujoco_menagerie"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="ghost" size="icon" aria-label="GitHub">
            <Github className="h-4 w-4" />
          </Button>
        </a>
      </div>
    </header>
  );
}
