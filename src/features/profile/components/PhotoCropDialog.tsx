import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Slider } from '@/shared/components/ui/Slider';
import { clampCrop, drawCrop, ZOOM_MAX, ZOOM_MIN, type Crop } from '../lib/cropImage';

/** The preview is drawn at this CSS size (times the screen's pixel ratio). */
const PREVIEW = 300;
/** Arrow keys move by this share of the square (Shift: 3×), + / − zoom by 10%. */
const STEP = 10 / PREVIEW;

export type PhotoCropDialogProps = {
  image: HTMLImageElement;
  /** Saving is in progress (the upload). */
  isSaving: boolean;
  onCancel: () => void;
  onSave: (crop: Crop) => void;
};

/**
 * «قص الصورة» (design `ProfileMe`): drag or use the arrow keys to move, the slider or + / − to
 * zoom. Saved as a square, shown as a circle.
 */
export function PhotoCropDialog({ image, isSaving, onCancel, onSave }: PhotoCropDialogProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; crop: Crop; scale: number } | null>(null);
  const [crop, setCrop] = useState<Crop>({ zoom: 1, dx: 0, dy: 0 });

  /** Functional, so quick key repeats build on each other. */
  const update = (change: (current: Crop) => Crop) =>
    setCrop((current) => clampCrop(image, change(current)));

  useEffect(() => {
    if (canvasRef.current) {
      drawCrop(canvasRef.current, image, crop, Math.round(PREVIEW * window.devicePixelRatio));
    }
  }, [image, crop]);

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      crop,
      scale: 1 / event.currentTarget.clientWidth,
    };
  };
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const start = drag.current;
    if (!start) return;
    update(() => ({
      ...start.crop,
      dx: start.crop.dx + (event.clientX - start.x) * start.scale,
      dy: start.crop.dy + (event.clientY - start.y) * start.scale,
    }));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const step = event.shiftKey ? STEP * 3 : STEP;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      update((c) => ({ ...c, dx: c.dx + move[0], dy: c.dy + move[1] }));
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      update((c) => ({ ...c, zoom: c.zoom + 0.1 }));
    } else if (event.key === '-') {
      event.preventDefault();
      update((c) => ({ ...c, zoom: c.zoom - 0.1 }));
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onCancel()}
      title="قص الصورة"
      dismissible={!isSaving}
      footer={
        <>
          <Button variant="outline" onClick={onCancel} disabled={isSaving}>
            إلغاء
          </Button>
          <Button onClick={() => onSave(crop)} isLoading={isSaving}>
            {isSaving ? 'جارٍ الحفظ…' : 'احفظ الصورة'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-full max-w-[300px]">
          <canvas
            ref={canvasRef}
            tabIndex={0}
            role="img"
            aria-label="منطقة القص. حرّك الصورة بالأسهم، وكبّرها بـ + و −"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={onKeyDown}
            className="block aspect-square w-full cursor-grab touch-none rounded-xl bg-muted focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none active:cursor-grabbing"
          />
          {/* The circle the photo is shown in. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_9999px_color-mix(in_srgb,var(--color-background)_60%,transparent)] ring-2 ring-primary/70 [clip-path:inset(0_round_0.75rem)]"
          />
        </div>
        <Slider
          label="التكبير"
          value={Math.round(crop.zoom * 100)}
          onValueChange={(value) => update((c) => ({ ...c, zoom: value / 100 }))}
          min={ZOOM_MIN * 100}
          max={ZOOM_MAX * 100}
          step={5}
          formatValue={(value) => `${value}%`}
          className="w-full max-w-[300px]"
        />
        <p className="max-w-[300px] text-center text-xs text-muted-foreground">
          اسحب الصورة لتحريكها، أو استخدم الأسهم من لوحة المفاتيح. تُحفظ مربعة وتُعرض دائرية.
        </p>
      </div>
    </Dialog>
  );
}
