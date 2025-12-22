import React from "react";
import styles from "../app/page.module.css";

export function Panel({
  title,
  caption,
  actionSlot,
  children,
}: {
  title: string;
  caption?: string;
  actionSlot?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          {caption && <p className={styles.panelCaption}>{caption}</p>}
          <h3 className={styles.panelTitle}>{title}</h3>
        </div>
        {actionSlot}
      </div>
      <div className={styles.panelBody}>{children}</div>
    </section>
  );
}

