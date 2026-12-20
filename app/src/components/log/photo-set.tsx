import { useRef, useState } from "react";

import { uploadAdminImage } from "../../lib/api/media.functions";
import { PhotoCrop } from "./photo-crop";

export type EditablePhoto = { src: string; alt: string; altAr?: string };

const photoName = /\.(jpe?g|png|webp|gif|heic|heif)$/i;

export function PhotoSet({
  photos,
  max,
  onChange,
  preview = true,
  layout = "list",
}: {
  photos: EditablePhoto[];
  max: number;
  onChange: (photos: EditablePhoto[]) => void;
  preview?: boolean;
  layout?: "list" | "strip";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftSrc, setDraftSrc] = useState<string | null>(null);
  const [cropFiles, setCropFiles] = useState<File[]>([]);
  const [cropped, setCropped] = useState<Blob[]>([]);
  const previewSrc = draftSrc || photos[0]?.src || "";
  const cropFile = cropFiles[cropped.length] ?? null;

  function onFiles(list: FileList | null) {
    if (!list || pending || cropFiles.length) return;
    const room = Math.max(0, max - photos.length);
    const files = Array.from(list)
      .filter(isPhoto)
      .slice(0, layout === "strip" ? room : max);
    if (!files.length) {
      setError("Use a jpeg, png, or webp photo.");
      return;
    }
    setError(null);
    setCropped([]);
    setCropFiles(files);
    if (inputRef.current) inputRef.current.value = "";
  }

  function cancelCrop() {
    setCropFiles([]);
    setCropped([]);
  }

  async function confirmCrop(blob: Blob) {
    const next = [...cropped, blob];
    if (next.length < cropFiles.length) {
      setCropped(next);
      return;
    }
    setCropFiles([]);
    setCropped([]);
    await uploadCropped(next);
  }

  async function uploadCropped(blobs: Blob[]) {
    setPending(true);
    setError(null);
    const localUrl = URL.createObjectURL(blobs[0]);
    setDraftSrc(localUrl);
    try {
      const uploaded: EditablePhoto[] = [];
      for (const blob of blobs) {
        const dataBase64 = await shrinkToJpeg(blob);
        const result = await uploadAdminImage({ data: { dataBase64 } });
        if (!result.ok) {
          setError(result.error);
          break;
        }
        uploaded.push({ src: result.url, alt: "", altAr: "" });
      }
      if (uploaded.length) {
        const merged = layout === "strip" ? [...photos, ...uploaded] : [...uploaded, ...photos];
        onChange(merged.filter((photo) => photo.src).slice(0, max));
      }
    } catch {
      setError("That photo did not upload. Save it as a JPEG and try once more.");
    } finally {
      URL.revokeObjectURL(localUrl);
      setDraftSrc(null);
      setPending(false);
    }
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const next = photos.slice();
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next);
  }

  if (layout === "strip") {
    return (
      <div>
        <div className="flex gap-2 overflow-x-auto">
          {photos.map((photo, index) => (
            <div key={`${photo.src}-${index}`} className="relative min-w-[9.5rem] flex-1">
              <img src={photo.src} alt={photo.alt} className="aspect-[4/3] w-full bg-ocean object-cover" />
              {index === 0 ? (
                <span className="face-mono absolute left-2 top-2 bg-navy/80 px-2 py-1 text-ivory">Preview</span>
              ) : null}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-navy/80 px-1.5 py-1">
                {index > 0 ? (
                  <button
                    type="button"
                    aria-label="Move photo left"
                    onClick={() => move(index, -1)}
                    className="face-mono px-1 text-ivory hover:text-sand"
                  >
                    ←
                  </button>
                ) : (
                  <span className="w-5" aria-hidden />
                )}
                <button
                  type="button"
                  onClick={() => onChange(photos.filter((_, photoIndex) => photoIndex !== index))}
                  className="face-mono text-sand"
                >
                  Remove
                </button>
                {index < photos.length - 1 ? (
                  <button
                    type="button"
                    aria-label="Move photo right"
                    onClick={() => move(index, 1)}
                    className="face-mono px-1 text-ivory hover:text-sand"
                  >
                    →
                  </button>
                ) : (
                  <span className="w-5" aria-hidden />
                )}
              </div>
            </div>
          ))}
          {draftSrc ? (
            <img src={draftSrc} alt="" className="aspect-[4/3] min-w-[9.5rem] flex-1 bg-ocean object-cover opacity-70" />
          ) : null}
          {photos.length < max ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => inputRef.current?.click()}
              className="face-mono grid aspect-[4/3] min-w-[9.5rem] flex-1 place-items-center border border-dashed border-ivory/50 text-ivory hover:border-ivory disabled:opacity-50"
            >
              {pending ? "Uploading" : "Add"}
            </button>
          ) : null}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif"
          multiple
          className="sr-only"
          onChange={(event) => onFiles(event.currentTarget.files)}
        />
        {error ? <p className="mt-3 text-[0.95rem] text-sand">{error}</p> : null}
        {cropFile ? (
          <PhotoCrop
            key={`${cropped.length}-${cropFile.name}-${cropFile.lastModified}`}
            file={cropFile}
            index={cropped.length + 1}
            total={cropFiles.length}
            onCancel={cancelCrop}
            onConfirm={confirmCrop}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div>
      {preview ? (
        previewSrc ? (
          <img src={previewSrc} alt={photos[0]?.alt || ""} className="aspect-[16/10] w-full bg-ocean object-cover" />
        ) : (
          <div className="grid aspect-[16/10] w-full place-items-center bg-ocean">
            <span className="face-mono text-mist">No photo yet</span>
          </div>
        )
      ) : null}
      <ul className="mt-4">
        {photos.map((photo, index) => (
          <li key={`${photo.src}-${index}`} className="flex items-center justify-between gap-3 border-t border-mist/30 py-3">
            <span className="flex min-w-0 items-center gap-3">
              <img src={photo.src} alt="" className="h-12 w-16 shrink-0 bg-ocean object-cover" />
              <span className="face-mono text-steel">{index === 0 ? "Preview" : String(index + 1).padStart(2, "0")}</span>
            </span>
            <span className="flex shrink-0 gap-4">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => move(index, -1)}
                className="face-mono text-mist hover:text-ivory disabled:opacity-30"
              >
                Up
              </button>
              <button
                type="button"
                disabled={index === photos.length - 1}
                onClick={() => move(index, 1)}
                className="face-mono text-mist hover:text-ivory disabled:opacity-30"
              >
                Down
              </button>
              <button
                type="button"
                onClick={() => onChange(photos.filter((_, photoIndex) => photoIndex !== index))}
                className="face-mono text-sand"
              >
                Remove
              </button>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={pending}
          onClick={() => inputRef.current?.click()}
          className="face-mono bg-ivory px-5 py-2.5 text-navy transition-colors hover:bg-clay disabled:opacity-50"
        >
          {pending ? "Uploading" : max === 1 && photos.length ? "Change photo" : "Upload photos"}
        </button>
        <span className="face-mono text-steel">
          {photos.length} / {max}. The first photo is the preview.
        </span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif"
        multiple
        className="sr-only"
        onChange={(event) => onFiles(event.currentTarget.files)}
      />
      {error ? <p className="mt-3 text-[0.95rem] text-sand">{error}</p> : null}
      {cropFile ? (
        <PhotoCrop
          key={`${cropped.length}-${cropFile.name}-${cropFile.lastModified}`}
          file={cropFile}
          index={cropped.length + 1}
          total={cropFiles.length}
          onCancel={cancelCrop}
          onConfirm={confirmCrop}
        />
      ) : null}
    </div>
  );
}

function isPhoto(file: File): boolean {
  if (file.type.startsWith("image/")) return true;
  return photoName.test(file.name);
}

async function shrinkToJpeg(file: Blob): Promise<string> {
  const bitmap = await loadBitmap(file);
  const maxEdge = 1600;
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  if (!blob) throw new Error("blob");
  return blobToBase64(blob);
}

async function loadBitmap(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file);
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      return await createImageBitmap(image);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
