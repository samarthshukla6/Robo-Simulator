import React from "react";
import { Panel } from "../panel";
import styles from "../../app/page.module.css";

export function GuideSection() {
  return (
    <Panel
      title="User guide"
      caption="Onboarding in 60 seconds"
      actionSlot={<span className={styles.pill}>Solo-Start</span>}
    >
      <div className={styles.guideGrid}>
        <div className={styles.guideCard}>
          <p className={styles.guideTitle}>1. Pick your model</p>
          <p className={styles.guideText}>
            Use the selector on the left to swap between text and vision presets. The
            system prompt preview updates instantly. Adjust the system prompt if you need a
            different persona or constraints.
          </p>
        </div>
        <div className={styles.guideCard}>
          <p className={styles.guideTitle}>2. Start chatting</p>
          <p className={styles.guideText}>
            Jump into Chat & vision. Use quick prompt bubbles or type your own; messages
            stream back live. Stop the stream anytime with the stop button.
          </p>
        </div>
        <div className={styles.guideCard}>
          <p className={styles.guideTitle}>3. Prototype structured</p>
          <p className={styles.guideText}>
            Structured JSON turns a prompt into a predictable object—use it for plans or
            specs. Embeddings show a vector preview. Transcription accepts uploads or
            microphone recording.
          </p>
        </div>
      </div>
    </Panel>
  );
}

