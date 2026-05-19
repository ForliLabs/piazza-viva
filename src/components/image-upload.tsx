"use client";

import Image from "next/image";
import { useState, useCallback, useEffect, useRef } from "react";

type ImageUploadProps = {
  onUpload: (url: string) => void;
  currentUrl?: string | null;
  label?: string;
};

export default function ImageUpload({ onUpload, currentUrl, label }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(currentUrl || null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const previewObjectUrlRef = useRef<string | null>(null);

  const revokePreviewObjectUrl = useCallback(() => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }
  }, []);

  useEffect(() => () => revokePreviewObjectUrl(), [revokePreviewObjectUrl]);

  useEffect(() => {
    if (!currentUrl) {
      revokePreviewObjectUrl();
      setPreview(null);
      return;
    }

    setPreview(currentUrl);
  }, [currentUrl, revokePreviewObjectUrl]);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);

      // Client-side validation
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        setError("Formato non supportato. Usa JPEG, PNG o WebP.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("File troppo grande. Massimo 5MB.");
        return;
      }

      // Show local preview immediately without base64 inflation
      revokePreviewObjectUrl();
      const previewObjectUrl = URL.createObjectURL(file);
      previewObjectUrlRef.current = previewObjectUrl;
      setPreview(previewObjectUrl);

      // Upload
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload fallito");

        revokePreviewObjectUrl();
        setPreview(data.url);
        onUpload(data.url);
      } catch (err) {
        revokePreviewObjectUrl();
        setError(err instanceof Error ? err.message : "Upload fallito");
        setPreview(currentUrl || null);
      } finally {
        setUploading(false);
      }
    },
    [currentUrl, onUpload, revokePreviewObjectUrl],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-zinc-700">
        {label || "Immagine evento (opzionale)"}
      </label>
      <div
        className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragOver
            ? "border-rose-400 bg-rose-50"
            : preview
              ? "border-emerald-300 bg-emerald-50"
              : "border-zinc-300 bg-zinc-50 hover:border-zinc-400"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        {preview ? (
          <div className="space-y-3">
            <div className="relative mx-auto aspect-[4/3] w-full max-w-sm overflow-hidden rounded-xl">
              <Image
                src={preview}
                alt="Anteprima"
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 384px"
                className="object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                revokePreviewObjectUrl();
                setPreview(null);
                onUpload("");
              }}
              className="text-sm font-semibold text-red-600 hover:text-red-700"
            >
              Rimuovi immagine
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {uploading ? (
              <div className="flex flex-col items-center gap-2">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-rose-600" />
                <p className="text-sm text-zinc-600">Caricamento in corso...</p>
              </div>
            ) : (
              <>
                <p className="text-3xl">📸</p>
                <p className="text-sm font-medium text-zinc-600">
                  Trascina un&apos;immagine qui o{" "}
                  <label className="cursor-pointer font-semibold text-rose-700 hover:text-rose-800">
                    sfoglia
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFile(file);
                      }}
                    />
                  </label>
                </p>
                <p className="text-xs text-zinc-400">JPEG, PNG o WebP · Max 5MB</p>
              </>
            )}
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}
