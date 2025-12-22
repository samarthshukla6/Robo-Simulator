import React from "react";
import styles from "../../app/page.module.css";

const quickPrompts = [
  "Summarize the latest chat into a one-slide update.",
  "Draft a 3-step launch plan with owners and deadlines.",
  "Give me 5 edgy taglines for a futuristic AI product.",
  "Pretend you are my cofounder:challenge the idea in 3 points.",
];

interface QuickPromptsProps {
  onPromptClick: (prompt: string) => void;
  disabled?: boolean;
}

export function QuickPrompts({ onPromptClick, disabled }: QuickPromptsProps) {
  return (
    <div className={styles.quickPrompts}>
      {quickPrompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          className={styles.promptChip}
          onClick={() => onPromptClick(prompt)}
          disabled={disabled}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}

