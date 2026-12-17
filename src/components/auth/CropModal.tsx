"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";

type Props = {
  /** Object URL of the picked image. */
  src: string;
  onCancel: () => void;
  onApply: (dataUrl: string) => void;
};

const CANVAS = 260;
const OUTPUT = 320;

/**
 * Circular crop, matching the "Crop Photo" frame. Drag to reposition, slider
 * to zoom. The result is drawn to an offscreen canvas and returned as a data
 * URL so the caller doesn't need to know how it was produced.
 */
export default function CropModal({ src, onCancel, onApply }: Props) {
  const [zoom, setZoom] = useState(1);
  const [rawOffset, setOffset] = useState({ x: 0, y: 0 });
  const [natural, setNatural] = useState({ w: 0, h: 0 });
  const dragging = useRef<{ x: number; y: number } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setNatural({ w: img.naturalWidth, h: img.naturalHeight });
      imgRef.current = img;
    };
    img.src = src;
  }, [src]);

  // Scale so the shorter edge fills the crop circle at zoom 1.
  const baseScale =
    natural.w && natural.h ? CANVAS / Math.min(natural.w, natural.h) : 1;
  const scale = baseScale * zoom;
  const drawW = natural.w * scale;
  const drawH = natural.h * scale;

  const clamp = (next: { x: number; y: number }) => {
    const maxX = Math.max(0, (drawW - CANVAS) / 2);
    const maxY = Math.max(0, (drawH - CANVAS) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, next.x)),
      y: Math.max(-maxY, Math.min(maxY, next.y)),
    };
  };

  /*
   * The stored offset stays raw and is clamped here instead of in an effect.
   * Zooming back out then changes the limits for free: no second render pass,
   * and no chance of the drawn position disagreeing with the stored one.
   */
  const offset = clamp(rawOffset);

  function handleApply() {
    const img = imgRef.current;
    if (!img) return;

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT;
    canvas.height = OUTPUT;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ratio = OUTPUT / CANVAS;
    ctx.save();
    ctx.beginPath();
    ctx.arc(OUTPUT / 2, OUTPUT / 2, OUTPUT / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      img,
      OUTPUT / 2 - (drawW * ratio) / 2 + offset.x * ratio,
      OUTPUT / 2 - (drawH * ratio) / 2 + offset.y * ratio,
      drawW * ratio,
      drawH * ratio,
    );
    ctx.restore();

    onApply(canvas.toDataURL("image/png"));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Crop photo"
        className="animate-modal-in w-full max-w-[340px] rounded-[var(--radius-card)] bg-surface p-5 shadow-xl"
      >
        <h2 className="mb-4 text-center text-[14px] font-semibold text-ink">
          Crop photo
        </h2>

        <div
          className="relative mx-auto overflow-hidden rounded-full bg-surface-sunken"
          style={{ width: CANVAS, height: CANVAS }}
          onPointerDown={(e) => {
            dragging.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragging.current) return;
            setOffset({
              x: e.clientX - dragging.current.x,
              y: e.clientY - dragging.current.y,
            });
          }}
          onPointerUp={() => {
            dragging.current = null;
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
            style={{
              width: drawW,
              height: drawH,
              transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
            }}
          />
        </div>

        <label className="mt-4 block">
          <span className="mb-1.5 block text-[12px] font-medium text-ink">
            Zoom
          </span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full accent-black"
          />
        </label>

        <div className="mt-4 flex gap-2">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" onClick={handleApply} disabled={!natural.w}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
