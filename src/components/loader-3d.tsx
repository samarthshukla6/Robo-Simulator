"use client";

import React from "react";
import styles from "../app/page.module.css";

interface Loader3DProps {
  message: string;
  modelLoading?: boolean;
  modelProgress?: number;
}

export function Loader3D({ message, modelLoading = false, modelProgress = 0 }: Loader3DProps) {
  return (
    <div className={styles.loader3DRow}>
      <div className={styles.loader3DLeft}>
        {modelLoading && modelProgress > 0 && (
          <div className={styles.modelProgressContainer}>
            <div className={styles.modelProgressBar}>
              <div 
                className={styles.modelProgressFill} 
                style={{ width: `${modelProgress}%` }}
              />
            </div>
            <span className={styles.modelProgressText}>Loading model: {modelProgress}%</span>
          </div>
        )}
        <div className={styles.loader3DWrapper}>
          <div className={styles.loader3DBox}>
            <div className={styles.loader3DFace}></div>
            <div className={styles.loader3DFace}></div>
            <div className={styles.loader3DFace}></div>
            <div className={styles.loader3DFace}></div>
            <div className={styles.loader3DFace}></div>
            <div className={styles.loader3DFace}></div>
          </div>
        </div>
      </div>
      <div className={styles.loader3DRight}>
        <p className={styles.loader3DText}>{message}</p>
      </div>
    </div>
  );
}

