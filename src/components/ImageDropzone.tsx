import React, { useRef, useState } from "react";
import { ImagePlus, X, Camera } from "lucide-react";
import {
  fileToImagePayload,
  urlToImagePayload,
  type LoadedImagePayload,
} from "../lib/imageUtils";

interface ImageDropzoneProps {
  image: LoadedImagePayload | null;
  onImageChange: (payload: LoadedImagePayload | null) => void;
  uploadLabel: string;
  uploadHint: string;
  sampleLabel: string;
  sampleUrl: string;
  sampleFileName: string;
  onError: (msg: string) => void;
}

export function ImageDropzone({
  image,
  onImageChange,
  uploadLabel,
  uploadHint,
  sampleLabel,
  sampleUrl,
  sampleFileName,
  onError,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onError("File harus berupa gambar (JPG, PNG, atau WebP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      onError("Ukuran gambar maksimal 10 MB.");
      return;
    }
    try {
      const payload = await fileToImagePayload(file);
      onImageChange(payload);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Gagal membaca gambar.");
    }
  };

  const handleSampleClick = async () => {
    setLoadingSample(true);
    try {
      const payload = await urlToImagePayload(sampleUrl, sampleFileName);
      onImageChange(payload);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Gagal memuat gambar contoh.");
    } finally {
      setLoadingSample(false);
    }
  };

  return (
    <div className="space-y-3">
      {!image ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`relative flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-8 text-center transition-colors ${
            dragging
              ? "border-teal-600 bg-teal-50/60"
              : "border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-50"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">
            <ImagePlus className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-sm font-medium text-slate-900 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            {uploadLabel}
          </button>
          <p className="mt-1 text-xs text-slate-500">{uploadHint}</p>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
          <img
            src={image.previewUrl}
            alt={image.fileName}
            referrerPolicy="no-referrer"
            className="max-h-72 w-full object-contain bg-slate-900/5"
          />
          <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
            <span className="truncate font-mono">{image.fileName}</span>
            <button
              type="button"
              onClick={() => onImageChange(null)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleSampleClick}
          disabled={loadingSample}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Camera className="h-3.5 w-3.5 text-teal-700" />
          <span>{loadingSample ? "Memuat..." : sampleLabel}</span>
        </button>

        {!image && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
          >
            Pilih file
          </button>
        )}
      </div>
    </div>
  );
}
