"use client";


const loader3DRowCls =
  "grid grid-cols-[90px_1fr] gap-2 items-start p-2 my-2";
const loader3DLeftCls =
  "flex flex-col gap-2 items-start";
const loader3DRightCls =
  "flex items-center min-h-8";
const loader3DTextCls =
  "text-text-secondary text-13 font-medium tracking-[0.2px] animate-loaderPulse m-0";
const modelProgressContainerCls =
  "flex flex-col gap-1 w-full max-w-[90px]";
const modelProgressBarCls =
  "w-full h-1 bg-panel-strong rounded-[2px] overflow-hidden border border-border";
const modelProgressFillCls =
  "h-full bg-[linear-gradient(90deg,rgba(168,85,247,0.8),rgba(56,189,248,0.8))] rounded-[2px] transition-[width_0.3s_ease] shadow-[0_0_8px_rgba(168,85,247,0.4)]";
const modelProgressTextCls =
  "text-9 text-text-secondary font-medium tracking-[0.1px] whitespace-nowrap overflow-hidden text-ellipsis";

interface Loader3DProps {
  message: string;
  modelLoading?: boolean;
  modelProgress?: number;
}

export function Loader3D({ message, modelLoading = false, modelProgress = 0 }: Loader3DProps) {
  return (
    <div className={loader3DRowCls}>
      <div className={loader3DLeftCls}>
        {modelLoading && modelProgress > 0 && (
          <div className={modelProgressContainerCls}>
            <div className={modelProgressBarCls}>
              <div
                className={modelProgressFillCls}
                style={{ width: `${modelProgress}%` }}
              />
            </div>
            <span className={modelProgressTextCls}>Loading model: {modelProgress}%</span>
          </div>
        )}
        <div className="loader3DWrapper">
          <div className="loader3DBox">
            <div className="loader3DFace"></div>
            <div className="loader3DFace"></div>
            <div className="loader3DFace"></div>
            <div className="loader3DFace"></div>
            <div className="loader3DFace"></div>
            <div className="loader3DFace"></div>
          </div>
        </div>
      </div>
      <div className={loader3DRightCls}>
        <p className={loader3DTextCls}>{message}</p>
      </div>
    </div>
  );
}

