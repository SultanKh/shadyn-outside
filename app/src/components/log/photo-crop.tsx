import { useEffect, useRef, useState } from "react";

type CropBox = { x: number; y: number; w: number; h: number };
type Handle = "move" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const MIN = 0.08;

export function PhotoCrop({
  file,
  index,
  total,
  onCancel,
  onConfirm,
}: {
  file: File;
  index: number;
  total: number;
  onCancel: () => void;
  onConfirm: (blob: Blob) => void | Promise<void>;
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const drag = useRef<{ handle: Handle; startX: number; startY: number; box: CropBox } | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [box, setBox] = useState<CropBox>({ x: 0, y: 0, w: 1, h: 1 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    setBox({ x: 0, y: 0, w: 1, h: 1 });
    setBusy(false);
    setError(null);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  function point(event: React.PointerEvent) {
    const image = imageRef.current;
    if (!image) return { x: 0, y: 0 };
    const rect = image.getBoundingClientRect();
    return {
      x: clamp((event.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((event.clientY - rect.top) / rect.height, 0, 1),
    };
  }

  function onPointerDown(handle: Handle, event: React.PointerEvent) {
    event.preventDefault();
    event.stopPropagation();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    const start = point(event);
    drag.current = { handle, startX: start.x, startY: start.y, box };
  }

  function onPointerMove(event: React.PointerEvent) {
    if (!drag.current) return;
    const now = point(event);
    const dx = now.x - drag.current.startX;
    const dy = now.y - drag.current.startY;
    setBox(resizeBox(drag.current.box, drag.current.handle, dx, dy));
  }

  function onPointerUp() {
    drag.current = null;
  }

  async function confirm() {
    const image = imageRef.current;
    if (!image || busy) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await cropToJpeg(image, box);
      await onConfirm(blob);
      setBusy(false);
    } catch {
      setError("That crop did not work. Try the photo once more.");
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-crop-title"
      className="fixed inset-0 z-[80] grid place-items-center bg-navy/90 px-4 py-8"
    >
      <div className="w-full max-w-3xl border-2 border-ivory bg-navy p-4 sm:p-6">
        <p id="photo-crop-title" className="face-mono text-ivory">
          Crop photo {index} of {total}
        </p>
        <p className="mt-2 max-w-[52ch] text-[0.95rem] text-mist">
          Drag the frame, or pull a corner, then save the crop.
        </p>
        <div className="relative mx-auto mt-5 w-fit max-w-full">
          {src ? (
            <img
              ref={imageRef}
              src={src}
              alt=""
              draggable={false}
              className="block max-h-[62vh] max-w-full select-none"
            />
          ) : null}
          <div
            className="absolute border-2 border-ivory"
            style={{
              left: `${box.x * 100}%`,
              top: `${box.y * 100}%`,
              width: `${box.w * 100}%`,
              height: `${box.h * 100}%`,
              boxShadow: "0 0 0 9999px rgba(8, 16, 28, 0.55)",
            }}
            onPointerDown={(event) => onPointerDown("move", event)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {(["nw", "ne", "sw", "se", "n", "s", "e", "w"] as Handle[]).map((handle) => (
              <button
                key={handle}
                type="button"
                aria-label={`Resize crop ${handle}`}
                className={`absolute h-4 w-4 border border-navy bg-ivory ${handleClass(handle)}`}
                onPointerDown={(event) => onPointerDown(handle, event)}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
              />
            ))}
          </div>
        </div>
        {error ? (
          <p role="alert" className="mt-4 text-[0.95rem] text-sand">
            {error}
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-4">
          <button
            type="button"
            disabled={busy}
            onClick={confirm}
            className="face-mono bg-ivory px-5 py-2.5 text-navy transition-colors hover:bg-clay disabled:opacity-50"
          >
            {busy ? "Cropping" : "Use this crop"}
          </button>
          <button type="button" onClick={onCancel} className="face-mono text-mist hover:text-ivory">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function handleClass(handle: Handle): string {
  if (handle === "nw") return "-left-2 -top-2 cursor-nwse-resize";
  if (handle === "ne") return "-right-2 -top-2 cursor-nesw-resize";
  if (handle === "sw") return "-bottom-2 -left-2 cursor-nesw-resize";
  if (handle === "se") return "-bottom-2 -right-2 cursor-nwse-resize";
  if (handle === "n") return "left-1/2 -top-2 -translate-x-1/2 cursor-ns-resize";
  if (handle === "s") return "-bottom-2 left-1/2 -translate-x-1/2 cursor-ns-resize";
  if (handle === "w") return "-left-2 top-1/2 -translate-y-1/2 cursor-ew-resize";
  return "-right-2 top-1/2 -translate-y-1/2 cursor-ew-resize";
}

function resizeBox(box: CropBox, handle: Handle, dx: number, dy: number): CropBox {
  if (handle === "move") {
    return {
      x: clamp(box.x + dx, 0, 1 - box.w),
      y: clamp(box.y + dy, 0, 1 - box.h),
      w: box.w,
      h: box.h,
    };
  }
  let { x, y, w, h } = box;
  if (handle.includes("w")) {
    const nextX = clamp(x + dx, 0, x + w - MIN);
    w = w + (x - nextX);
    x = nextX;
  }
  if (handle.includes("e")) w = clamp(w + dx, MIN, 1 - x);
  if (handle.includes("n")) {
    const nextY = clamp(y + dy, 0, y + h - MIN);
    h = h + (y - nextY);
    y = nextY;
  }
  if (handle.includes("s")) h = clamp(h + dy, MIN, 1 - y);
  return { x, y, w, h };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

async function cropToJpeg(image: HTMLImageElement, box: CropBox): Promise<Blob> {
  const sourceW = image.naturalWidth;
  const sourceH = image.naturalHeight;
  if (!sourceW || !sourceH) throw new Error("image");
  const sx = Math.round(box.x * sourceW);
  const sy = Math.round(box.y * sourceH);
  const sw = Math.max(1, Math.round(box.w * sourceW));
  const sh = Math.max(1, Math.round(box.h * sourceH));
  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error("blob");
  return blob;
}
